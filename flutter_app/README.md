# Altraware Flutter app

Company app for Android and iOS with a public studio, services, portfolio,
WhatsApp brief and local bookmarks. The admin area uses Firebase Auth, Firestore,
Cloudinary via the website API, FCM notifications and an authenticated AI tool.
The public assistant connects to the website AI service. The website's
`/app-preview` is a browser mockup, not this installed app.

## Run and verify

Install Flutter 3.47.2 (or a compatible stable SDK) and the Android SDK; iOS
builds additionally require macOS, Xcode and CocoaPods. From `flutter_app`:

```sh
flutter create --platforms=android,ios --project-name altraware_app --org com.altraware .
flutter pub get
dart run flutter_launcher_icons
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

## Launcher icon, Google login & public AI

After generating Android/iOS runners and running `flutter pub get`, run
`dart run flutter_launcher_icons` to generate the supplied launcher icon for
both platforms. CI does this before the Android build. For iOS, generate the
iOS runner on macOS and follow Firebase's native iOS configuration steps.

The admin's Google button uses native Google Sign-In on Android and iOS and
Firebase popup sign-in on web. Enable Google in Firebase Authentication, add
Android SHA-1/SHA-256 fingerprints for **both debug and actual release signing
certificates**, download a matching `google-services.json` containing the web
OAuth client, and configure the Google services plugin. On iOS add the matching
`GoogleService-Info.plist` and reversed client-ID URL scheme in Xcode. Firebase
must have the correct application IDs and allowlisted, verified team emails.
Never commit these files or private credentials. Configuration and a real-device
login test are still required; an APK build alone does not prove login works.

The public AI assistant uses the website's `/api/ai/public-chat`, without admin
sign-in. Conversations are sent to an external AI provider; do not submit
sensitive details. A configured AI provider and durable Firestore-backed daily
budget are required. If either is unavailable, the assistant reports that it
cannot respond rather than pretending a canned answer is live AI.
