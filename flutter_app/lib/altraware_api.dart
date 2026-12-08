import 'dart:convert';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:http/http.dart' as http;
import 'package:image_picker/image_picker.dart';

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
    required this.editable,
  });

  final String id;
  final String label;
  final String section;
  final String src;
  final bool overridden, editable;

  factory SiteMediaItem.fromJson(Map<String, dynamic> json) => SiteMediaItem(
        id: json['id']?.toString() ?? '',
        label: json['label']?.toString() ?? '',
        section: json['section']?.toString() ?? '',
        src: json['src']?.toString() ?? '',
        overridden: json['overridden'] == true,
        editable: json['editable'] != false,
      );
}

class AltrawareApi {
  // Never send a Firebase bearer token to a user-supplied server.
  static const String baseUrl = 'https://altra.tanzaniareach.com';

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
    required XFile file,
  }) async {
    final size = await file.length();
    if (size == 0 || size > 12 * 1024 * 1024) {
      throw Exception('Choose an image no larger than 12 MB.');
    }
    final headers = await _authHeaders();
    if (headers.isEmpty) throw Exception('Sign in to upload.');
    final signRes = await http.post(Uri.parse('$baseUrl/api/media/sign'),
        headers: {...headers, 'Content-Type': 'application/json'},
        body: jsonEncode({'placementId': placementId})).timeout(const Duration(seconds: 15));
    final signed = jsonDecode(signRes.body) as Map<String, dynamic>;
    if (signRes.statusCode != 200 || signed['ok'] != true) {
      throw Exception(signed['error']?.toString() ?? 'Could not prepare upload.');
    }
    final cloudName = signed['cloudName']?.toString() ?? '';
    if (!RegExp(r'^[a-zA-Z0-9_-]+$').hasMatch(cloudName)) throw Exception('Invalid Cloudinary account.');
    final req = http.MultipartRequest('POST', Uri.https('api.cloudinary.com', '/v1_1/$cloudName/image/upload'));
    req.fields.addAll({
      'api_key': signed['apiKey'].toString(),
      'timestamp': signed['timestamp'].toString(),
      'folder': signed['folder'].toString(),
      'public_id': signed['publicId'].toString(),
      'signature': signed['signature'].toString(),
    });
    req.files.add(http.MultipartFile.fromBytes('file', await file.readAsBytes(), filename: file.name));
    final upload = await req.send().timeout(const Duration(seconds: 60));
    final uploadData = jsonDecode(await upload.stream.bytesToString()) as Map<String, dynamic>;
    if (upload.statusCode != 200 || uploadData['public_id'] is! String) {
      throw Exception('Cloudinary upload failed (${upload.statusCode}).');
    }
    final assign = await http.patch(Uri.parse('$baseUrl/api/media'),
        headers: {...await _authHeaders(), 'Content-Type': 'application/json'},
        body: jsonEncode({'placementId': placementId, 'action': 'set', 'publicId': uploadData['public_id']}))
        .timeout(const Duration(seconds: 20));
    final data = jsonDecode(assign.body) as Map<String, dynamic>;
    if (assign.statusCode != 200 || data['ok'] != true) {
      throw Exception('Image uploaded but not assigned. Sign in again or select it in the website media library.');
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

  /// Public assistant: the API keys stay on the website server.
  static Future<String> askPublicAi(List<Map<String, String>> messages) async {
    final res = await http.post(
      Uri.parse('$baseUrl/api/ai/public-chat'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'messages': messages}),
    ).timeout(const Duration(seconds: 30));
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200 || data['ok'] != true || data['content'] is! String) {
      throw Exception(data['error']?.toString() ?? 'The assistant is temporarily unavailable.');
    }
    return data['content'] as String;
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
