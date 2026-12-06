import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart' show defaultTargetPlatform, TargetPlatform, kIsWeb;

class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    if (kIsWeb) return web;
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return android;
      default:
        return web;
    }
  }

  static const FirebaseOptions web = FirebaseOptions(
    apiKey: 'AIzaSyBFTmSlO-9pO2OndHn_SaKGOTJITlOpVxs',
    appId: '1:285550515565:web:b57c14d39bbc71a27cb664',
    messagingSenderId: '285550515565',
    projectId: 'altraware-tech',
    authDomain: 'altraware-tech.firebaseapp.com',
    storageBucket: 'altraware-tech.firebasestorage.app',
  );

  static const FirebaseOptions android = FirebaseOptions(
    apiKey: 'AIzaSyAyaGbghEZUWUHNlMkDnwZ_F5jt7R6XaMA',
    appId: '1:285550515565:android:01b67542035474417cb664',
    messagingSenderId: '285550515565',
    projectId: 'altraware-tech',
    authDomain: 'altraware-tech.firebaseapp.com',
    storageBucket: 'altraware-tech.firebasestorage.app',
  );
}
