# Altraware company app — local demo

A separate Flutter app for Android and iOS, inspired by the existing Altraware
site. It includes a company home, services and indicative starting prices,
five-phase process, four selected projects, and a brief that opens a prepared
WhatsApp message. It does not replace or modify the website.

Project bookmarks are stored locally with `shared_preferences` and can be found using the Saved filter in Our work. The contact
brief stays in memory while the app is open and is **not** submitted to a server;
users must explicitly send the message in WhatsApp. There is no authentication,
database, email sending, payment processing, analytics or sync. Do not use the
app for sensitive information. Project screenshots and external links require an
internet connection; an offline placeholder is shown if an image cannot load.
This is not an offline-first synced application.

## Run locally

1. Install Flutter stable (Dart 3.7 or later), Android Studio and its Android SDK;
   for iOS builds also use macOS with Xcode and CocoaPods. Run `flutter doctor`.
2. From this `flutter_app` directory generate the native platform scaffolding:

   ```sh
   flutter create --platforms=android,ios --project-name altraware_app --org com.altraware .
   flutter pub get
   flutter run
   ```

   After generation, add `<uses-permission android:name="android.permission.INTERNET" />`
   directly inside `<manifest>` in `android/app/src/main/AndroidManifest.xml`,
   above `<application>`, so release builds can load project images.

   The repository intentionally includes the Flutter source, assets and tests,
   not generated Android/iOS runner files. `flutter create` without `--overwrite`
   preserves existing app files. Check the Android/iOS bundle identifiers and
   signing settings before publishing. Flutter will require internet access to
   download its SDK dependencies and packages.
3. For checks run `flutter analyze` and `flutter test`. Test on a small Android
   device/emulator and an iOS device, including large text, offline images,
   WhatsApp not installed, keyboard navigation and reduced motion. Opening links
   requires a suitable external app or browser.

## Before production

Replace the local demo storage with a reviewed backend only when ready. Add
server-side authentication and authorization, abuse controls, validation,
privacy policy and retention procedures before collecting client briefs; do not
assume bookmarks or local preferences are secure storage. Review project rights,
prices and claims with the team. Check asset and dependency licenses and test
accessibility, performance and real network conditions. Package versions are
specified in `pubspec.yaml`; resolve and commit the lockfile when Flutter is
available so builds are reproducible.

The dashboard icon opens a static **admin design preview**. It has no login,
backend connection or real client data. The company screens remain accessible.
See `../docs/firebase-integration-plan.md` for the planned web/mobile Firebase
integration and security prerequisites; it is not configured or deployed.

## Assistant preview

The assistant is a local rules-based demonstration with prepared answers and navigation to Services, Work and Contact. It is not an AI model and does not transmit or persist conversations. A real AI service, server-side security and data review would be needed later. The website `/app-preview` is a separate interactive browser mockup, not a Flutter build.
