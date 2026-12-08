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
- 🛠️ **Admin Console** (`/admin`) — Google Sign-In (allowlisted team emails) _or_ master key → HMAC-signed HttpOnly session cookie. Workspace tools (projects, tasks, quotations), live backend diagnostics, and an AI studio chat.
- 🖼️ **Media Manager** (`/admin/media`) — supported site image placements in one gallery. Upload to Cloudinary, paste any image URL, or pick from the Cloudinary library. Overrides live in Firestore (`site_media`) and can be reset anytime.
- 📬 **Client Portal** (`/portal`) — clients sign in with Google to follow the briefs they've submitted.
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
| Admin          | `ADMIN_MASTER_KEY` · `ADMIN_ALLOWED_EMAILS`                               |
| SMTP           | `SMTP_HOST` · `SMTP_PORT` · `SMTP_SECURE` · `SMTP_USER` · `SMTP_PASS` · `SMTP_FROM` · `ADMIN_NOTIFICATION_EMAIL` |
| AI engines     | `INCEPTION_API_KEY(S)` · `AGNES_API_KEY(S)` · `GROQ_API_KEY(S)` (base URL / model overrides in `.env.example`) |
| Kill switch    | `DISABLE_ADMIN_DEMO=true` → `/admin` & `/portal` return 404               |

## ☁️ Deployment

- 🚀 Push to `main` → **Vercel** production deploy (Node 22.x via `engines`). GitHub Actions **Web CI** runs lint, typecheck, tests & build on every push.
- 🔑 **Firebase → Authentication → Authorized domains:** add `altra.tanzaniareach.com` and your `*.vercel.app` preview domain so Google Sign-In works on deployed URLs.
- 📱 **Android:** Actions → **Build Altraware Signed Android APK** → download the `altraware-app-release-apk` artifact (`app-release.apk`).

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

- Admin sessions are HMAC-SHA256 signed, HttpOnly, fixed 10-minute cookies; master-key comparison is constant-time.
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
and a recent interactive sign-in (10 minutes) for direct admin collection
access. Existing email/password admin accounts **must have verified emails**
before rollout. The website Admin SDK bypasses Firestore rules, so the server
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
backup/retry process. Test production login, contact, media upload, alerts and
Android/iOS device flows before treating the deployment as fully verified.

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
