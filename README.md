<p align="center">
  <img src="public/altraware-logo.png" alt="Altraware Technology logo" width="120" />
</p>

<h1 align="center">Altraware Technology</h1>

<p align="center">
  <strong>Mizizi ya nyumbani. Ufundi wa dunia.</strong> 🌍<br />
  Rooted at home. Engineered for the world.
</p>

<p align="center">
  A Dar es Salaam software studio building mobile-first websites, apps &amp; business systems for Tanzania 🇹🇿
</p>

<p align="center">
  <a href="https://altra.tanzaniareach.com">🌐 Live site</a> ·
  <a href="https://altraware-technology.vercel.app">▲ Vercel app</a> ·
  <a href="https://github.com/mwijay12/altranix">📦 GitHub repo</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Firebase_Admin-FFCA28?logo=firebase&logoColor=black" alt="Firebase Admin" />
  <img src="https://img.shields.io/badge/Flutter-02569B?logo=flutter&logoColor=white" alt="Flutter" />
  <img src="https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white" alt="Node.js 22" />
</p>

---

## ✨ What lives here

- 🌐 **Public website** — Home journey, About, Services, Platforms, Impact (portfolio), Pricing, Process, Contact brief, Privacy & Terms. Bilingual flavour (Kiswahili + English), M-Pesa-aware copy, motion-rich sections.
- 🛠️ **Admin Console** (`/admin`) — Google Sign-In (three approved team emails) → HMAC-signed HttpOnly session cookie. Workspace tools (projects, tasks, quotations), live backend diagnostics, and an AI studio chat.
- 🖼️ **Media Manager** (`/admin/media`) — supported site image placements in one gallery. Upload to Cloudinary, paste any image URL, or pick from the Cloudinary library. Overrides live in Firestore (`site_media`) and can be reset anytime.
- 📬 **Client Portal** (`/portal`) — clients sign in with Google or verified email/password to follow the briefs they've submitted.
- 📩 **Contact pipeline** — `/contact` saves the brief first (Firestore + local JSON fallback), then sends Nodemailer SMTP emails and FCM push notifications to admins. Honeypot + per-IP rate limiting included.
- 🤖 **AI chat** (`/api/ai/chat`) — admin-only, with an Inception → Agnes → Groq fallback chain.
- 📱 **Flutter app** (`flutter_app/`) — admin preview with Google Sign-In, live briefs stream, FCM push, Cloudinary uploads. Signed release APK is built by GitHub Actions.

## 🧱 Tech stack

| Layer    | Tools                                                                 |
| -------- | --------------------------------------------------------------------- |
| Web      | Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · Motion |
| Backend  | Firebase Admin SDK (Auth, Firestore, FCM) · Cloudinary · Nodemailer SMTP |
| Mobile   | Flutter (Android) — signed APK via GitHub Actions                     |
| Hosting  | Vercel (production) · GitHub Actions CI (Web + APK)                   |

## 🚀 Quick start

**Prerequisites:** Node.js 22.x + npm.

```bash
npm ci
cp .env.example .env.local   # fill in the values below
npm run dev                  # → http://localhost:3000
```

**Checks before you push:**

```bash
npm test            # node:test suite
npm run lint        # ESLint
npx tsc --noEmit    # typecheck
npm run build       # production build
```

## 🔐 Environment variables

Copy `.env.example` to `.env.local` locally, and set the same variables in Vercel (Production + Preview).

| Group          | Variables                                                                 |
| -------------- | ------------------------------------------------------------------------- |
| Site / SEO     | `NEXT_PUBLIC_SITE_URL`                                                    |
| Cloudinary     | `CLOUDINARY_URL` · `CLOUDINARY_API_KEY` · `CLOUDINARY_API_SECRET` · `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` · `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` |
| Firebase (web) | `NEXT_PUBLIC_FIREBASE_API_KEY` · `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` · `NEXT_PUBLIC_FIREBASE_PROJECT_ID` · `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` · `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` · `NEXT_PUBLIC_FIREBASE_APP_ID` · `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` |
| Firebase Admin | `FIREBASE_SERVICE_ACCOUNT_JSON` (server-only — required for Google Sign-In verification) |
| Admin          | `ADMIN_MASTER_KEY` (cookie-signing secret; not a login method)                               |
| SMTP           | `SMTP_HOST` · `SMTP_PORT` · `SMTP_SECURE` · `SMTP_USER` · `SMTP_PASS` · `SMTP_FROM` · `ADMIN_NOTIFICATION_EMAIL` |
| AI engines     | `INCEPTION_API_KEY(S)` · `AGNES_API_KEY(S)` · `GROQ_API_KEY(S)` (base URL / model overrides in `.env.example`) |
| Kill switch    | `DISABLE_ADMIN_DEMO=true` → `/admin` & `/portal` return 404               |

## ☁️ Deployment

- 🚀 Push to `main` → **Vercel** production deploy (Node 22.x via `engines`). GitHub Actions **Web CI** runs lint, typecheck, tests & build on every push.
- 🔑 **Firebase → Authentication → Authorized domains:** add `altra.tanzaniareach.com` and your `*.vercel.app` preview domain so Google Sign-In works on deployed URLs.
- 📱 **Android:** Actions → **Build Altraware Signed Android APK** → download the `altraware-app-release-apk` artifact (`app-release.apk`).

### UI component conventions

The project uses TypeScript, Tailwind CSS and the shadcn-compatible `src/components/ui` directory; global styles live in `src/app/globals.css` and `@/*` maps to `src/*`. `auth-section-1.tsx` is the shared client/admin login layout, wired to real Firebase actions by each page. The animated panel uses `@paper-design/shaders-react` and falls back to a CSS gradient for reduced motion. No stock image is needed. The repository has no `components.json`; if you want to add shadcn CLI-managed components later, run `npx shadcn@latest init` and select the existing aliases and global stylesheet, reviewing its proposed changes before applying them.

### Admin identity and rollout

- Only the three explicitly approved Google accounts in the server allowlist can be admins. The approved list is in `src/lib/server/admin-policy.ts`; change it only with owner authorization. Keep `ADMIN_MASTER_KEY` (used only to sign cookies) and Firebase Admin credentials server-side.
- Google admin browser sessions require both an identity-bound, short-lived HttpOnly cookie and a matching, verified Firebase ID token on protected API calls. Switching accounts locks the admin view; failed login clears the old cookie. Native API clients may use an authorized recent Google Firebase bearer token. Previous cookie formats are invalidated by this release.
- Enable Google and Email/Password in Firebase Authentication. Email/password clients must verify their email before accessing briefs or documents; use the same address used on the project brief.
- Before deploying, verify the allowlist and Firebase Admin configuration in each environment, then test a real authorized login and a different, non-admin account in the same browser and another tab. Confirm the production Firebase rules separately; repository rules are not deployed automatically.

## 🖼️ Images & Google indexing

- Every public image carries descriptive `alt` text, and `src/app/sitemap.ts` emits an **image sitemap** (`<image:image>` entries) covering the hero, founder, service, process and project imagery — so Google Images can discover and index the studio's pictures. 🖼️
- `src/app/robots.ts` allows all crawlers — including **Googlebot-Image** — everywhere except `/admin` and `/portal`.
- Site images are managed from `/admin/media` (Cloudinary cloud `oc8018um`); the default catalogue lives in `src/data/media-inventory.ts`.

## 🗂️ Project structure

```
src/
  app/            → routes, pages & API endpoints (contact, media, admin, ai, portal)
  components/ui/  → reusable UI + admin/portal screens
  lib/server/     → firebase-admin, admin-auth, ai-router, mailer, media-store, briefs-store
  lib/seo.ts      → SITE_URL, descriptions & page metadata helpers
  data/           → altraware.ts (site content) · media-inventory.ts (image placements)
flutter_app/      → Flutter admin app (Android APK via CI)
firebase/         → firestore.rules
tests/            → node:test suite (npm test)
docs/             → audit & integration notes
```

## 🔒 Security notes

- Admin sessions are HMAC-SHA256 signed, HttpOnly, fixed 10-minute cookies; admin access requires a verified Google identity.
- Firestore rules: admin-allowlist writes, public read for `site_media` / `site_config`, deny-all catch-all.
- Contact briefs: rate-limited (5 / 10 min / IP), honeypot field, input clamps, HTML-escaped emails.
- Keep secrets server-only; in Vercel, store Cloudinary keys as **Sensitive** variables.

## 🤝 Contributing

Small studio repo — branch off `main`, open a PR, and keep Web CI green (`npm test` before pushing). 🙏

---

<p align="center">Made with ❤️ in Dar es Salaam · © 2026 Altraware Technology</p>

### Live media

Admin media uploads require Cloudinary credentials and a working `FIREBASE_SERVICE_ACCOUNT_JSON` with Firestore access in production. The uploaded image is stored in Cloudinary and its placement is saved to Firestore. Signed-in administrators can replace or reset supported placements in `/admin/media`; open site tabs receive updates live where Firebase public reads are configured, or check every five seconds as a fallback. The favicon, social-sharing metadata, and unused UAUT secondary image remain static; those placements are marked read-only. Without JavaScript, visitors see the bundled default images.

### Firestore security rules rollout

The repository's `firebase/firestore.rules` now requires verified admin email
a Google sign-in provider, and a recent interactive sign-in (10 minutes) for
direct admin collection access. Email/password accounts are not admin accounts. The website Admin SDK bypasses Firestore rules, so the server
also checks verified email and authentication time for Firebase admin tokens.
The client portal requires a verified email before reading matching briefs.

GitHub/Vercel deployment does **not** publish Firestore rules. Compare the
currently published rules in Firebase Console, test these rules in a staging
project or emulator (including allowed, unverified, expired and denied users),
and confirm the correct project and admin accounts before replacing them.
`firebase.json` points only to the rules file. After approval and testing, a
Firebase-authorized operator can deploy specifically with:

```sh
firebase deploy --only firestore:rules --project altraware-tech
```

Do not put credentials in the repository or chat. Deploying rules is separate
from deploying the web application and can lock existing unverified users out.
In production, brief submission now fails visibly if Firestore is unavailable
instead of silently saving to ephemeral memory. Monitor delivery and establish a
backup/retry process. Previously acknowledged briefs that exist only in a local
`.data/briefs.json` are not automatically imported; before rollout, locate and
privately back up any such files and plan a reviewed, idempotent migration that
will not overwrite current records or resurrect intentionally deleted ones. On
serverless hosting local files may already be ephemeral. Test production login,
contact, media upload, alerts and Android/iOS device flows before treating the
deployment as fully verified. The Flutter web admin upload path has not been
adapted to the browser cookie/session and cross-origin requirements; do not rely
on it until it is fixed and tested. Native Flutter and the website admin use
different authentication paths.

### Public AI assistant

The website and Flutter app offer a public assistant through
`/api/ai/public-chat`, separate from the authenticated admin AI route. The server
keeps provider keys private, restricts message size/history, applies an in-memory
per-instance throttle and reserves a shared daily request budget in Firestore.
The durable cap defaults to 200 requests per UTC day and can be adjusted using
`PUBLIC_AI_DAILY_LIMIT` (0–5000); set `PUBLIC_AI_DISABLED=true` to disable it.
Firestore Admin configuration and at least one configured AI provider are
required; the endpoint fails closed if its shared budget cannot be checked.
Configure provider billing limits and distributed abuse protection at the edge:
the per-instance throttle alone is not a distributed per-IP limiter. Messages
are sent to the configured external AI provider; users are warned not to share
sensitive information. Verify provider configuration and live behavior before
announcing availability.

### Shared admin workspace

Clients, projects, tasks, quotations, invoices and manually recorded payment
entries can be saved to a shared Firestore workspace through the authenticated
admin API. It uses a revision check to reject conflicting edits and encrypts
workspace contents with AES-256-GCM before storage. This is separate from the
public contact briefs collection.

Before deploying or entering real data:

1. Verify Firebase Admin service account access and review/test the published
   Firestore rules. Direct client access to `admin_workspace` must be denied;
   only the server Admin SDK should access it. Rules in this repository do not
   publish themselves.
2. Configure `ADMIN_WORKSPACE_ENCRYPTION_KEY` as a securely generated **32-byte
   random key encoded in base64**, as a server-only secret in the correct
   deployment environments. Never use a `NEXT_PUBLIC_` variable or share it in
   chat. Keep an access-controlled backup of the same key. Changing or losing it
   makes existing workspace records unreadable; a rotation/migration process is
   required before changing the key.
3. Sign in as an authorized admin. After testing with non-sensitive sample data,
   look for **Saved to cloud** before leaving. The API fails closed if Firestore
   or the encryption key is unavailable. Actual Firebase permissions and
   production behavior must be verified separately.
4. Previous browser-only data is never automatically uploaded or deleted.
   Export a backup from the old browser, then explicitly choose **Import browser
   workspace** after reviewing the replacement warning. Import/restore replaces
   the shared workspace; it does not merge. A conflict requires exporting
   unsaved work and reloading before retrying.

An unencrypted recovery copy may be stored in browser local storage while edits
are unsaved. Do not use shared/untrusted devices for confidential client data;
keep exported JSON backups private. This first implementation stores the entire
workspace as one encrypted document with a request limit of 650 KB, not an
unlimited database or a full backup/audit system. Plan regular backups, access
reviews, retention and key recovery before relying on it for business records.

### Document branding and remote signatures (review before use)

The Documents editor supports a client PNG/JPG/WebP logo (up to 8 MB input,
processed locally to a bounded PNG), an editable agreement, and an optional
manually configured promotion. After choosing a logo, verify its preview, save,
and wait for cloud sync. Older published versions remain unchanged. Use only
logos the client has authorized. Select English or Kiswahili per document;
stock labels and unchanged default text switch languages, but user-written
project names, descriptions, offers, terms, and agreements must be translated
and reviewed by the admin. The optional agreement is a starting draft, not
legal or tax advice. Confirm scope, taxes, payment details and local law before
sending. The editable agreement draft prompts the parties to agree domain and
hosting responsibilities, maintenance, migration and payment evidence; it
does not activate a domain, collect payment, create receipts or guarantee SEO.
Existing draft and published agreements are not automatically updated. Keep
payment evidence separately and verify it before recording payment.
Browser Print / Save PDF produces the branded preview. The reference
price must be genuine; no seasonal price, expiration or tax is assumed.

After saving and syncing the editor, an admin can publish an immutable version
for a specific client email. The signed-in client sees only documents matching
the verified email on their Firebase account. Each party reviews the full version
and explicitly consents before signing; the stored record includes the exact
version hash, signer-entered name, sign-in identity available to the server,
server timestamp and signature mark. The admin session cookie is shared-role
and does **not** establish an individual admin's identity; the audit record says
"Authenticated admin session" unless an identified Firebase bearer is used.
Edits require publishing a new version; old signed versions are not overwritten.
Admin and client can refresh and print a copy. Signatures kept in the pad are
only kept in its current UI session, not a reusable server library.

This feature depends on the same stable `ADMIN_WORKSPACE_ENCRYPTION_KEY` and
Firebase Admin credentials as the shared workspace. Contracts and signatures
are encrypted server-side and stored in `client_contracts`; direct Firestore
access must be denied by deployed rules. The client uses Google or email/password sign-in and a
verified email, but that does not prove the signer’s legal identity or authority.
Review consent, record retention, access controls, identity verification,
revocation/corrections, and applicable Tanzanian law with qualified advisers
before relying on it for contracts. Do not treat it as a certified e-signature
service. There is currently no automated notification, revocation workflow or
audit export; users must coordinate sharing and back up signed copies. The
first version lists up to 100 records per view. Actual Firestore rules, logins,
concurrent signing, restore, and PDF printing must be verified in a controlled
environment before live business use.

#### UI component conventions

This app already uses TypeScript and Tailwind CSS v4. Its component alias
`@/components/ui` resolves to `src/components/ui`, with global styles in
`src/app/globals.css` and component-specific CSS modules beside components.
The signature pad uses the existing `motion/react` and `lucide-react` packages,
so a separate `framer-motion` install is not necessary. There is no shadcn CLI
configuration in this checkout. If the team later wants the shadcn CLI, run
`npx shadcn@latest init` on a clean branch and select the existing Tailwind v4,
`@/components`, and `@/components/ui` paths; review generated changes before
accepting them. The `src/` prefix is intentional: it is how this Next.js app's
`@/*` alias maps to the source tree, not a missing root-level components folder.

### Client portal updates and notifications

After a successful project brief, the client is invited to sign in at `/portal`
with the **same verified email** used on the brief. The team can publish a
private text update from a client's profile or the workspace Settings backend
panel. The portal shows that client's updates and published documents; messages
are not sent to WhatsApp automatically. Updates and notification device tokens
are encrypted using the same stable `ADMIN_WORKSPACE_ENCRYPTION_KEY` as the
workspace; losing or changing that key without migration makes them unreadable.

Browser push is optional and requires an explicit client click and permission.
To configure it, enable Firebase Cloud Messaging and set the public
`NEXT_PUBLIC_FIREBASE_VAPID_KEY` from Firebase Console (Cloud Messaging → Web
Push certificates), as well as the existing Firebase web configuration, Firebase
Admin credentials and the stable server-only workspace encryption key. A secure
HTTPS origin and a supported browser are required; some browsers, including
certain iOS configurations, require an installed web app. FCM acceptance does
not guarantee delivery. Notifications contain only a generic alert, not client
or project details. Clients can disable notifications per browser; they can
still sign in and refresh the portal without push.

`client_updates` and `client_notification_devices` must be denied to all direct
Firestore clients. The included rules are **not deployed by GitHub or Vercel**:
compare the live rules and deploy only after approval and emulator testing.
No live Firebase Auth, FCM delivery or browser permission test is implied by
local unit tests. The initial inbox shows at most 100 entries and push targets at
most 50 registered devices per client; production use needs pagination, device
lifecycle/retention and a delivery/audit policy.
