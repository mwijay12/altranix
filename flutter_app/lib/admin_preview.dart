import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:image_picker/image_picker.dart';

import 'altraware_api.dart';

class AdminPreview extends StatefulWidget {
  const AdminPreview({super.key});
  @override
  State<AdminPreview> createState() => _AdminPreviewState();
}

class _AdminPreviewState extends State<AdminPreview> with SingleTickerProviderStateMixin {
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  late final TabController _tabs = TabController(length: 3, vsync: this);

  bool _signingIn = false;
  String? _authError;
  List<SiteMediaItem> _media = [];
  bool _loadingMedia = false;
  String? _uploadingId;
  String? _fcmToken;

  bool get _firebaseReady => Firebase.apps.isNotEmpty;

  @override
  void initState() {
    super.initState();
    if (_firebaseReady && FirebaseAuth.instance.currentUser != null) {
      _onSignedIn();
    }
  }

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _tabs.dispose();
    super.dispose();
  }

  Future<void> _onSignedIn() async {
    _loadMedia();
    _syncFcm();
  }

  Future<void> _syncFcm() async {
    try {
      final messaging = FirebaseMessaging.instance;
      await messaging.requestPermission();
      final token = await messaging.getToken();
      if (token != null && mounted) {
        setState(() => _fcmToken = token);
        await AltrawareApi.registerFcmToken(token);
      }
    } catch (_) {
      // Optional on simulators/web without FCM config
    }
  }

  Future<void> _loadMedia() async {
    setState(() => _loadingMedia = true);
    try {
      final items = await AltrawareApi.fetchMediaInventory();
      if (mounted) setState(() => _media = items);
    } catch (e) {
      if (mounted) _toast(e.toString());
    } finally {
      if (mounted) setState(() => _loadingMedia = false);
    }
  }

  Future<void> _signInWithGoogle() async {
    setState(() {
      _signingIn = true;
      _authError = null;
    });
    try {
      UserCredential cred;
      if (kIsWeb) {
        final provider = GoogleAuthProvider()..setCustomParameters({'prompt': 'select_account'});
        cred = await FirebaseAuth.instance.signInWithPopup(provider);
      } else {
        final google = GoogleSignIn();
        await google.signOut(); // Always offer an account chooser for team members.
        final account = await google.signIn();
        if (account == null) {
          if (mounted) setState(() => _authError = 'Google sign-in was cancelled.');
          return;
        }
        final tokens = await account.authentication;
        if (tokens.idToken == null) throw FirebaseAuthException(code: 'missing-google-token', message: 'Google sign-in is not configured for this app. Check the Firebase OAuth client and signing certificate.');
        cred = await FirebaseAuth.instance.signInWithCredential(GoogleAuthProvider.credential(idToken: tokens.idToken, accessToken: tokens.accessToken));
      }
      final signedEmail = (cred.user?.email ?? '').trim().toLowerCase();
      if (cred.user?.emailVerified != true || !AltrawareApi.isAllowedAdminEmail(signedEmail)) {
        await FirebaseAuth.instance.signOut();
        if (mounted) {
          setState(() => _authError = 'Access denied. Use a verified account in the Altraware admin allowlist.');
        }
        return;
      }
      await _onSignedIn();
    } on FirebaseAuthException catch (e) {
      if (mounted) setState(() => _authError = e.message ?? 'Google sign-in failed.');
    } catch (e) {
      if (mounted) setState(() => _authError = e.toString());
    } finally {
      if (mounted) setState(() => _signingIn = false);
    }
  }

  Future<void> _signIn() async {
    final email = _emailCtrl.text.trim().toLowerCase();
    final password = _passCtrl.text;
    if (!AltrawareApi.isAllowedAdminEmail(email)) {
      setState(() => _authError = 'Only authorized Altraware team emails can sign in.');
      return;
    }
    if (password.isEmpty) {
      setState(() => _authError = 'Enter your password.');
      return;
    }
    setState(() {
      _signingIn = true;
      _authError = null;
    });
    try {
      final cred = await FirebaseAuth.instance.signInWithEmailAndPassword(email: email, password: password);
      if (cred.user?.emailVerified != true) {
        await FirebaseAuth.instance.signOut();
        if (mounted) setState(() => _authError = 'Verify your email before signing in.');
        return;
      }
      await _onSignedIn();
    } on FirebaseAuthException catch (e) {
      if (mounted) setState(() => _authError = e.message ?? 'Sign-in failed.');
    } catch (e) {
      if (mounted) setState(() => _authError = e.toString());
    } finally {
      if (mounted) setState(() => _signingIn = false);
    }
  }

  Future<void> _pickAndUpload(SiteMediaItem item) async {
    final picker = ImagePicker();
    final picked = await picker.pickImage(source: ImageSource.gallery, imageQuality: 88);
    if (picked == null) return;
    setState(() => _uploadingId = item.id);
    try {
      final updated = await AltrawareApi.uploadSiteMedia(placementId: item.id, file: picked);
      if (!mounted) return;
      setState(() {
        _media = _media.map((m) => m.id == updated.id ? updated : m).toList();
      });
      _toast('Updated "${item.label}" via Cloudinary.');
    } catch (e) {
      if (mounted) _toast(e.toString());
    } finally {
      if (mounted) setState(() => _uploadingId = null);
    }
  }

  void _toast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  @override
  Widget build(BuildContext context) {
    if (!_firebaseReady) {
      return Scaffold(
        backgroundColor: const Color(0xfff6f2ec),
        appBar: AppBar(title: const Text('Studio Admin')),
        body: const Center(child: Text('Firebase is not initialized in this environment.')),
      );
    }

    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        final user = snapshot.data;
        final isAllowed = user != null && user.emailVerified && AltrawareApi.isAllowedAdminEmail(user.email);

        if (!isAllowed) {
          return Scaffold(
            backgroundColor: const Color(0xfff6f2ec),
            appBar: AppBar(title: const Text('Altraware Admin'), backgroundColor: const Color(0xfff6f2ec)),
            body: ListView(
              padding: const EdgeInsets.all(20),
              children: [
                const Text('ALTRAWARE · POCKET STUDIO',
                    style: TextStyle(fontSize: 11, color: Color(0xffad3d20), letterSpacing: 1, fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                const Text('Team Sign In', style: TextStyle(fontSize: 32, fontWeight: FontWeight.w700, letterSpacing: -1)),
                const SizedBox(height: 8),
                const Text('Sign in with an authorized Altraware, David, or Clemence email to manage briefs, site images, and notifications.',
                    style: TextStyle(color: Color(0xff5d5b58), height: 1.5)),
                const SizedBox(height: 16),
                OutlinedButton.icon(
                  onPressed: _signingIn ? null : _signInWithGoogle,
                  style: OutlinedButton.styleFrom(
                    backgroundColor: Colors.white,
                    foregroundColor: const Color(0xff141719),
                    minimumSize: const Size(double.infinity, 50),
                    side: const BorderSide(color: Color(0xffd6cfc7)),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  icon: const Icon(Icons.g_mobiledata, size: 28, color: Color(0xffc93a18)),
                  label: Text(
                    _signingIn ? 'Signing in...' : 'Continue with Google',
                    style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                  ),
                ),
                const SizedBox(height: 16),
                const Row(
                  children: [
                    Expanded(child: Divider(color: Color(0xffd6cfc7))),
                    Padding(
                      padding: EdgeInsets.symmetric(horizontal: 10),
                      child: Text('OR EMAIL & PASSWORD', style: TextStyle(fontSize: 11, color: Color(0xff5d5b58), fontWeight: FontWeight.w600)),
                    ),
                    Expanded(child: Divider(color: Color(0xffd6cfc7))),
                  ],
                ),
                const SizedBox(height: 16),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: allowedAdminEmails
                      .map((email) => ActionChip(
                            label: Text(email, style: const TextStyle(fontSize: 11)),
                            onPressed: () => setState(() => _emailCtrl.text = email),
                          ))
                      .toList(),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: _emailCtrl,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(labelText: 'Team email', border: OutlineInputBorder(), filled: true, fillColor: Colors.white),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _passCtrl,
                  obscureText: true,
                  onSubmitted: (_) => _signIn(),
                  decoration: const InputDecoration(labelText: 'Password', border: OutlineInputBorder(), filled: true, fillColor: Colors.white),
                ),
                if (_authError != null) ...[
                  const SizedBox(height: 10),
                  Text(_authError!, style: const TextStyle(color: Color(0xffb91c1c), fontWeight: FontWeight.w600)),
                ],
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: _signingIn ? null : _signIn,
                  child: Text(_signingIn ? 'Signing in...' : 'Sign in to Studio'),
                ),
              ],
            ),
          );
        }

        return Scaffold(
          backgroundColor: const Color(0xfff6f2ec),
          appBar: AppBar(
            title: Text(user.email ?? 'Altraware Admin', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
            backgroundColor: const Color(0xfff6f2ec),
            actions: [
              IconButton(
                tooltip: 'Sign out',
                icon: const Icon(Icons.logout),
                onPressed: () => FirebaseAuth.instance.signOut(),
              ),
            ],
            bottom: TabBar(
              controller: _tabs,
              labelColor: const Color(0xffc93a18),
              tabs: const [
                Tab(icon: Icon(Icons.inbox_outlined), text: 'Briefs'),
                Tab(icon: Icon(Icons.image_outlined), text: 'Site Pics'),
                Tab(icon: Icon(Icons.notifications_active_outlined), text: 'Alerts'),
              ],
            ),
          ),
          body: TabBarView(
            controller: _tabs,
            children: [
              // 1. Real-time Firestore Briefs
              StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
                stream: FirebaseFirestore.instance.collection('briefs').orderBy('createdAt', descending: true).limit(50).snapshots(),
                builder: (context, snap) {
                  if (snap.hasError) {
                    return Center(child: Text('Firestore error: ${snap.error}'));
                  }
                  if (!snap.hasData) {
                    return const Center(child: CircularProgressIndicator());
                  }
                  final docs = snap.data!.docs;
                  if (docs.isEmpty) {
                    return const Center(child: Text('No project briefs in Firestore yet.'));
                  }
                  return ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: docs.length,
                    itemBuilder: (context, i) {
                      final d = docs[i].data();
                      return Card(
                        margin: const EdgeInsets.only(bottom: 10),
                        child: ListTile(
                          title: Text('${d['name'] ?? 'Client'} · ${d['projectType'] ?? ''}', style: const TextStyle(fontWeight: FontWeight.w700)),
                          subtitle: Text('${d['phone'] ?? ''} · ${d['email'] ?? ''}\n${d['budget'] ?? ''} · ${d['timeline'] ?? ''}'),
                          isThreeLine: true,
                        ),
                      );
                    },
                  );
                },
              ),

              // 2. Site Media Cloudinary Manager
              RefreshIndicator(
                onRefresh: _loadMedia,
                child: _loadingMedia && _media.isEmpty
                    ? const Center(child: CircularProgressIndicator())
                    : ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: _media.length,
                        itemBuilder: (context, i) {
                          final item = _media[i];
                          final busy = _uploadingId == item.id;
                          return Card(
                            margin: const EdgeInsets.only(bottom: 10),
                            child: ListTile(
                              leading: ClipRRect(
                                      borderRadius: BorderRadius.circular(8),
                                      child: Image.network(Uri.parse(AltrawareApi.baseUrl).resolve(item.src).toString(), width: 52, height: 52, fit: BoxFit.cover, errorBuilder: (_, error, stack) => const Icon(Icons.image_not_supported_outlined)),
                                    ),
                              title: Text(item.label, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                              subtitle: Text('${item.section}${item.overridden ? ' · Cloudinary Override' : ''}${item.editable ? '' : ' · Read-only'}', style: const TextStyle(fontSize: 12)),
                              trailing: FilledButton(
                                onPressed: busy || !item.editable ? null : () => _pickAndUpload(item),
                                child: Text(busy ? '...' : 'Change'),
                              ),
                            ),
                          );
                        },
                      ),
              ),

              // 3. Notifications
              ListView(
                padding: const EdgeInsets.all(20),
                children: [
                  const Text('Connected to the official Altraware website.', style: TextStyle(color: Color(0xff5d5b58))),
                  const SizedBox(height: 16),
                  Text('FCM Device Token: ${_fcmToken != null ? '${_fcmToken!.substring(0, 18)}...' : 'Pending / Emulator'}',
                      style: const TextStyle(fontSize: 12, color: Color(0xff5d5b58))),
                  const SizedBox(height: 10),
                  OutlinedButton.icon(
                    onPressed: _syncFcm,
                    icon: const Icon(Icons.sync),
                    label: const Text('Register Phone for Brief Alerts'),
                  ),
                  const SizedBox(height: 10),
                  FilledButton.icon(
                    onPressed: () async {
                      try {
                        await AltrawareApi.sendTestPush(
                          title: 'Altraware Studio Test',
                          body: 'Push notifications from website to APK are working!',
                        );
                        if (mounted) _toast('Test push notification sent!');
                      } catch (e) {
                        if (mounted) _toast(e.toString());
                      }
                    },
                    icon: const Icon(Icons.notifications_active),
                    label: const Text('Send Test Push Notification'),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }
}
