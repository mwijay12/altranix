import 'dart:async';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/widgets.dart';

/// UX logout; the server and Firestore rules independently enforce the limit.
class AdminSessionGuard extends StatefulWidget {
  const AdminSessionGuard({super.key, required this.child});
  final Widget child;

  @override
  State<AdminSessionGuard> createState() => _AdminSessionGuardState();
}

class _AdminSessionGuardState extends State<AdminSessionGuard> with WidgetsBindingObserver {
  StreamSubscription<User?>? _subscription;
  Timer? _expiry;
  int _generation = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    if (Firebase.apps.isNotEmpty) {
      _subscription = FirebaseAuth.instance.authStateChanges().listen(_checkUser);
    }
  }

  Future<void> _checkUser(User? user) async {
    final generation = ++_generation;
    if (user == null) { _expiry?.cancel(); return; }
    try {
      final token = await user.getIdTokenResult();
      if (!mounted || generation != _generation) return;
      final authTime = token.authTime;
      if (!user.emailVerified || authTime == null) {
        await FirebaseAuth.instance.signOut();
        return;
      }
      _expiry?.cancel();
      final remaining = authTime.add(const Duration(minutes: 10)).difference(DateTime.now());
      if (remaining <= Duration.zero) {
        await FirebaseAuth.instance.signOut();
      } else {
        _expiry = Timer(remaining, () {
          if (generation == _generation) unawaited(FirebaseAuth.instance.signOut());
        });
      }
    } catch (_) {
      // Fail closed if the session cannot be checked. Server and rules also enforce expiry.
      if (mounted && generation == _generation) await FirebaseAuth.instance.signOut();
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && Firebase.apps.isNotEmpty) {
      unawaited(_checkUser(FirebaseAuth.instance.currentUser));
    }
  }

  @override
  void dispose() {
    _generation++;
    _expiry?.cancel();
    _subscription?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
