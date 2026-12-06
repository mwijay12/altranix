import 'dart:convert';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:http/http.dart' as http;

const allowedAdminEmails = <String>{
  'altrawaretechnology@gmail.com',
  'mwijaydavie@gmail.com',
  'clemencengunda08@gmail.com',
  'davidbyanmwijage@gmail.com',
};

class SiteMediaItem {
  SiteMediaItem({
    required this.id,
    required this.label,
    required this.section,
    required this.src,
    required this.overridden,
  });

  final String id;
  final String label;
  final String section;
  final String src;
  final bool overridden;

  factory SiteMediaItem.fromJson(Map<String, dynamic> json) => SiteMediaItem(
        id: json['id']?.toString() ?? '',
        label: json['label']?.toString() ?? '',
        section: json['section']?.toString() ?? '',
        src: json['src']?.toString() ?? '',
        overridden: json['overridden'] == true,
      );
}

class AltrawareApi {
  static String baseUrl = 'https://altra.tanzaniareach.com';

  static bool isAllowedAdminEmail(String? email) {
    if (email == null) return false;
    return allowedAdminEmails.contains(email.trim().toLowerCase());
  }

  static Future<Map<String, String>> _authHeaders() async {
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) return {};
    final token = await user.getIdToken();
    return {'Authorization': 'Bearer $token'};
  }

  static Future<List<SiteMediaItem>> fetchMediaInventory() async {
    final res = await http
        .get(Uri.parse('$baseUrl/api/media'), headers: await _authHeaders())
        .timeout(const Duration(seconds: 12));
    if (res.statusCode != 200) {
      throw Exception('Failed to load site media (${res.statusCode})');
    }
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    final list = (data['items'] as List<dynamic>? ?? []);
    return list.map((e) => SiteMediaItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  static Future<SiteMediaItem> uploadSiteMedia({
    required String placementId,
    required String filePath,
  }) async {
    final req = http.MultipartRequest('POST', Uri.parse('$baseUrl/api/media/upload'));
    req.headers.addAll(await _authHeaders());
    req.fields['placementId'] = placementId;
    req.files.add(await http.MultipartFile.fromPath('file', filePath));
    final streamed = await req.send().timeout(const Duration(seconds: 30));
    final body = await streamed.stream.bytesToString();
    final data = jsonDecode(body) as Map<String, dynamic>;
    if (streamed.statusCode != 200 || data['ok'] != true) {
      throw Exception(data['error']?.toString() ?? 'Upload failed (${streamed.statusCode})');
    }
    return SiteMediaItem.fromJson(data['item'] as Map<String, dynamic>);
  }

  static Future<void> registerFcmToken(String fcmToken) async {
    final headers = await _authHeaders();
    if (headers.isEmpty) return;
    await http
        .post(
          Uri.parse('$baseUrl/api/admin/fcm-token'),
          headers: {...headers, 'Content-Type': 'application/json'},
          body: jsonEncode({'token': fcmToken}),
        )
        .timeout(const Duration(seconds: 10));
  }

  static Future<void> sendTestPush({required String title, required String body}) async {
    final headers = await _authHeaders();
    final res = await http
        .post(
          Uri.parse('$baseUrl/api/admin/notify'),
          headers: {...headers, 'Content-Type': 'application/json'},
          body: jsonEncode({'title': title, 'body': body}),
        )
        .timeout(const Duration(seconds: 10));
    if (res.statusCode != 200) {
      final data = jsonDecode(res.body) as Map<String, dynamic>;
      throw Exception(data['error']?.toString() ?? 'Push failed');
    }
  }

  static Future<({String content, String provider, String model})> askAi(
    List<Map<String, String>> messages,
  ) async {
    final headers = await _authHeaders();
    if (headers.isEmpty) {
      throw Exception('Sign in to use live AI.');
    }
    final res = await http
        .post(
          Uri.parse('$baseUrl/api/ai/chat'),
          headers: {...headers, 'Content-Type': 'application/json'},
          body: jsonEncode({'messages': messages}),
        )
        .timeout(const Duration(seconds: 25));
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200 || data['ok'] != true) {
      throw Exception(data['error']?.toString() ?? 'AI request failed (${res.statusCode})');
    }
    return (
      content: data['content']?.toString() ?? '',
      provider: data['provider']?.toString() ?? 'ai',
      model: data['model']?.toString() ?? '',
    );
  }
}
