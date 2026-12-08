# Altraware Flutter app

Company app for Android and iOS with a public studio, services, portfolio,
WhatsApp brief and local bookmarks. The admin area uses Firebase Auth, Firestore,
Cloudinary via the website API, FCM notifications and an authenticated AI tool.
The public assistant includes a local prepared-answer mode. The website's
`/app-preview` is a browser mockup, not this installed app.

## Run and verify

Install Flutter 3.47.2 (or a compatible stable SDK) and the Android SDK; iOS
builds additionally require macOS, Xcode and CocoaPods. From `flutter_app`:

```sh
flutter create --platforms=android,ios --project-name altraware_app --org com.altraware .
flutter pub get
flutter analyze
flutter test
flutter run
```

Native runners are generated, not committed. Configure the correct Firebase
Android/iOS applications, Google Sign-In and notification capabilities before
release. The Android CI workflow generates the runner, runs analyze/tests,
creates the release APK and signs it when the configured secrets are present.
A CI build is not a substitute for a real-device test.

## Admin access and media

Admin accounts must have a verified Firebase email on the allowlist. The admin
session expires **10 minutes after interactive sign-in**; refreshing the token
does not extend it. The client signs out on expiry and the server and Firestore
rules enforce the same limit. Firebase sign-in, FCM and uploads need working
production configuration and should be tested on a real device.

Editable images upload directly to Cloudinary using a short-lived server-signed
request and are then assigned in Firestore by the website API. Files are limited
to 12 MB. The website API origin is fixed to the official HTTPS domain so tokens
are not sent to arbitrary servers. The portfolio listens for supported media
updates; without a network connection it uses bundled default URLs.

The public contact screen prepares a WhatsApp message; it does not submit a
brief automatically. Local bookmarks are not a secure cloud backup. Avoid
including sensitive information in a WhatsApp brief without an agreed process.
See the root README for Firestore rules rollout and deployment prerequisites.
