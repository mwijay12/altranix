# Production readiness audit

## Changes and checks

- `dar-retail-pos.webp`: 104,268 bytes; `dar-studio-engineers.webp`: 174,336 bytes (WebP quality 81, original widths 1535 and 1536 pixels, both below 1600). PNG references and originals removed. These are illustrations, not documentary photographs.
- Source image elements were reviewed for explicit sizing or reserved parent frames (fixed-size logo plates, aspect-ratio boxes, or absolute images in sized media/stage containers). The Home hero is shader/SVG based; its first WordDrum layer does not use lazy loading. Other explicitly lazy images are lower-page content. Some raw `<img>` elements remain intentionally for canvas/layered effects and external assets.
- The unauthenticated `/admin` demo, workspace and email preview are disabled with a server-side production-build gate. Production HTTP smoke test: all three returned 404. This is **not authentication**; production and Vercel preview builds will not expose these demos. The public `/portal` remains a fictional sample with no private records.
- `/robots.txt` disallows `/admin` and `/portal`; the sitemap excludes them and includes privacy and terms. Robots rules do not protect data.
- Firestore rules are a narrowly scoped **unconnected template**, not a tested production policy. Admin access depends on trusted Firebase custom claims; published public documents must contain no secrets. Client users can read only their own UID-keyed documents and cannot write them. All unmatched paths are denied. The rules do not validate document fields, implement audit trails, or provision claims. Do not deploy before schema/claims review and emulator tests.
- `/privacy` and `/terms` are informational starting points describing the current implementation. Owner and legal review, data retention/handling decisions and vendor review are required before production reliance. The WhatsApp preparation form requires an initially unchecked acknowledgement and remains a browser-only draft until the user sends via WhatsApp.
- Seven unreferenced `*-demo.tsx` files were removed; production components remain.

## Remaining release gates

1. Implement real server-side authentication, session validation, staff roles and revocation before enabling administration; test cross-user authorization and avoid exposing private data in static assets.
2. Configure Firebase only after approval; test Firestore rules against the emulator for public, anonymous, owner, other-user, admin, revoked token and nested path scenarios, including queries and malformed writes. The emulator was not run here.
3. Obtain legal review of policy text, consent language, external providers and storage/retention practices. The pages do not certify compliance.
4. Measure CLS, LCP, image quality, mobile layout and 60fps performance with Lighthouse and on actual devices; source review and dimensions alone cannot establish CLS = 0. Review external image hosts and their actual responses.
5. Set `NEXT_PUBLIC_SITE_URL` to the confirmed production origin; verify deployment and robots/sitemap at that origin. Avoid entering real customer data into demo storage.
