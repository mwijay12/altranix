# Production readiness audit

## Changes and checks

- `dar-retail-pos.webp`: 104,268 bytes; `dar-studio-engineers.webp`: 174,336 bytes (WebP quality 81, original widths 1535 and 1536 pixels, both below 1600). PNG references and originals removed. These are illustrations, not documentary photographs.
- Source image elements were reviewed for explicit sizing or reserved parent frames (fixed-size logo plates, aspect-ratio boxes, or absolute images in sized media/stage containers). The Home hero is shader/SVG based; its first WordDrum layer does not use lazy loading. Other explicitly lazy images are lower-page content. Some raw `<img>` elements remain intentionally for canvas/layered effects and external assets.
- The unauthenticated `/admin` demo, workspace, email preview and fictional `/portal` are publicly accessible by default, including production and previews. Set `DISABLE_ADMIN_DEMO=true` and redeploy or restart to disable all four. The switch is **not authentication**. Do not enter real or sensitive data.
- `/robots.txt` disallows `/admin` and `/portal`; the sitemap excludes them and includes privacy and terms. Robots rules do not protect data.
- Firestore is not connected. The checked-in rules deny all client reads and writes. Design and emulator-test any future authorization policy before connecting real data.
- `/privacy` and `/terms` are informational starting points describing the current implementation. Owner and legal review, data retention/handling decisions and vendor review are required before production reliance. The WhatsApp preparation form requires an initially unchecked acknowledgement and remains a browser-only draft until the user sends via WhatsApp.
- Seven unreferenced `*-demo.tsx` files were removed; production components remain.

## Remaining release gates

1. Implement real server-side authentication, session validation, staff roles and revocation before using administration for real data; test cross-user authorization and avoid exposing private data in static assets.
2. Configure Firebase only after approval; test Firestore rules against the emulator for public, anonymous, owner, other-user, admin, revoked token and nested path scenarios, including queries and malformed writes. The emulator was not run here.
3. Obtain legal review of policy text, consent language, external providers and storage/retention practices. The pages do not certify compliance.
4. Measure CLS, LCP, image quality, mobile layout and 60fps performance with Lighthouse and on actual devices; source review and dimensions alone cannot establish CLS = 0. Review external image hosts and their actual responses.
5. Set `NEXT_PUBLIC_SITE_URL` to the confirmed production origin; verify deployment and robots/sitemap at that origin. Avoid entering real customer data into demo storage.
