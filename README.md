# altranix

## Studio admin demo

In development, visit `/admin` for the animated demo access screen and `/admin/workspace` for the
Altraware-branded dashboard. These unauthenticated demos return 404 in production builds (including production-mode previews), until real server-side authentication and authorization are implemented. `/portal` remains a public fictional preview. These are
not protected accounts: no passwords are collected or client-specific data shared. Moving
the dashboard to `/admin/workspace` does not change its browser storage key.
The
project uses Next.js, TypeScript and Tailwind CSS v4. Components live in
`src/components`, reusable UI components in `src/components/ui`, and global
styles in `src/app/globals.css` (with additional tokens in `src/styles`). The
`@/` alias maps to `src/`.

The admin is a customized, Corbel-inspired implementation, not the original
Corbel component. It uses `motion` and `lucide-react`. It is a front-end demo:
project and client records start as examples. Changes and saved quotations are
stored in unencrypted local browser storage; unsaved quotation edits are lost
when leaving the Documents view. There is no authentication, backend or sync. Do not use it for sensitive client data until
access control and storage are implemented. Tasks can be linked to projects and updated as work progresses. Project details
open filtered tasks or start a prefilled quotation. In Documents, create a
quotation or invoice with line items, discount and an
explicit tax rate, then choose **Print / Save PDF** and select your browser’s
PDF destination. Saved quotations can start invoice drafts. Invoice payments may be recorded or
removed manually, and the outstanding balance is calculated from those records;
no payment processing, verification or refund takes place. Review the terms,
tax treatment and payment details before sending. Settings can export or restore a JSON backup; that file contains
unencrypted client data and must be stored securely.

Run `node --experimental-strip-types --test tests/admin-data.test.mjs` (Node
22+) to check document calculations, migration and backup validation.

The repository already has the usual shadcn-style `src/components/ui` folder,
but does not have a shadcn CLI configuration. If you need to add shadcn
components, run `npx shadcn@latest init` and select the existing TypeScript,
Tailwind CSS and `@/components/ui` paths. Keeping reusable UI components there
makes CLI-generated imports predictable and separates them from app-specific
components. No additional Tailwind or TypeScript setup is required.

## Aperture scroll section

The reusable `ApertureScroll` is in `src/components/ui/aperture-scroll-hero.tsx`;
The About page uses it
as a chapter within the existing page, not as a replacement for the Home journey.
It uses the existing `motion` and `lucide-react` dependencies. Desktop reveals the
section on scroll; small screens, reduced-motion preferences and no-JavaScript
browsers receive a static version with the same links and content. No stock images
or extra providers are required.

## Pixel heat section

`src/components/ui/kiln-pixel-heat-hero.tsx` adapts the supplied Kiln pixel-field
idea for the Services page; the production component is in `src/components/ui/kiln-pixel-heat-hero.tsx`.
It uses the existing `motion`, `lucide-react` and `@/lib/utils` `cn` helper, so no
separate `cn` package or new provider is needed. The section omits the supplied
placeholder testimonials, social links and availability claims. The canvas pauses
when offscreen or hidden, honours reduced motion, and has play/pause and intensity
controls. With JavaScript disabled, the content and links remain available over a
static background. No images or externally loaded fonts are required.

## Text scroll reveal

`src/components/ui/text-scroll-reveal.tsx` contains the reusable word-by-word
scroll effects; presets are exported by `src/components/ui/text-scroll-reveal.tsx`.
The About and Process pages use the component without replacing the Home story.
It uses `framer-motion`; TypeScript, Tailwind and the project's `@/components/ui`
alias are already set up. Static text is rendered for reduced-motion users and
without JavaScript. The scrollbar uses browser-native scrolling and will respect
forced-colors mode. No images, additional providers, or icon assets are needed.

## Demo workspace access

The access screen is an adaptation of the supplied ring animation in
`src/components/ui/pro-sign-in-animation.tsx`, with an example in
the workspace access component. The client portal is a static, fictional preview; it
does not read the admin browser's local data. Never use these routes for actual
client records until authentication, server-side authorization, a database and
secure per-client access are implemented and reviewed. The UI uses existing
Tailwind, TypeScript and lucide-react; no external image or animation CSS
dependency is required.

## Poster footer

`src/components/ui/wild-hunt-footer.tsx` adapts the supplied Wild Hunt poster
concept to Altraware; `wild-hunt-footer.tsx` contains the implementation. The live
site passes its existing routes and contact details through `RevealFooter`.
Props allow a wordmark, background image and optional cutout, tagline, side
note, link columns, legal text, back-to-top link, preset and custom colors.
The local studio image replaces the supplied embedded artwork. Two original
inline tech SVGs are decorative; the optional canvas dither does not read image
pixels. The footer remains readable without JavaScript and respects reduced
motion. It uses existing React, Next.js and CSS modules; no new dependency is
needed. TypeScript and Tailwind are already configured; shadcn CLI setup is
explained above.

The two website service photographs are sourced from Unsplash (web development
workspace: photo 1498050108023-c5249f4df085; wireframe sketch: photo
1600132806608-231446b2e7af). They are illustrative stock photographs, not
images of the Altraware team or its own work.

## Project brief acknowledgement email

`/admin/email-preview` shows a fictional preview of the client acknowledgement;
it sends nothing and stores no enquiry. `src/lib/email/project-received.ts`
provides the subject, plain-text and escaped, responsive HTML versions ready to
pass to a future server-side Nodemailer `sendMail`. The contact form currently
prepares a WhatsApp message only; opening or sending it does not trigger this
email. Nodemailer, SMTP credentials, an API and database are intentionally not
configured yet.

When the backend is built, validate and store the brief server-side, then send
the acknowledgement only after confirmed acceptance, to the validated address.
Keep SMTP credentials and a verified sender on the server, add rate limiting,
anti-spam and idempotency to prevent abuse/duplicate messages, handle delivery
failures separately from persistence, and test actual rendering/deliverability
with the chosen provider. Do not claim receipt or success before confirmation.

The Process roadmap uses an AI-generated abstract route artwork as a decorative
background; it does not depict a client project. The contact page's next-steps
story reflects the current WhatsApp-only brief flow. Scroll-timeline effects are
progressive enhancements with static, readable fallbacks.

## Scroll-following SVG roadmap

`src/components/ui/svg-follow-scroll.tsx` is an Altraware adaptation of the
provided Skiper19 example, in `src/components/ui/svg-follow-scroll.tsx`.
`SvgFollowScroll` wraps the content whose height determines the drawing, accepts
`children`, optional `className` and an optional SVG `path` using the 64×1000
viewBox. The Process phases use it for a curving route. Framer Motion is already
installed; no provider or external images are required. The route is decorative,
and remains fully visible with reduced motion or without JavaScript. The path
tracks scroll both forwards and backwards; phase navigation and text remain
usable independently. `src/components/ui` is the existing shadcn-style component
path; CLI setup instructions are above.

## Brand intro and search visibility

`src/components/ui/amour-sunrise-preloader.tsx` and its demo adapt the supplied
sunrise idea into a short Altraware brand intro on Home, using the existing logo.
It is decorative rather than a real progress meter: it doesn't wait for assets,
hides no content from crawlers or no-JavaScript users, doesn't trap interaction,
plays on each Home page load, and is
skipped for reduced motion. `durationMs`, `word`, `caption`, and demo `loop`
are optional; no additional dependencies, assets or providers are required.

The public pages have page-specific metadata, canonical paths, a 1200×630 social
card, robots.txt and a sitemap (including relevant image URLs). The admin and
portal previews remain noindex; Vercel preview deployments are also noindex.
The URL shown in the user's deployment screenshot is the temporary default
canonical origin. **Set `NEXT_PUBLIC_SITE_URL` to the final public origin in
Vercel for production before indexing**, then redeploy. Do not set it to a
preview domain. Submit `/sitemap.xml` in Google Search Console for that
verified property and inspect key URLs and images after deployment. SEO tags
and sitemaps cannot guarantee indexing or rankings. Real stock photos are
identified above; decorative generated artwork is not presented as a client
project. Check accessibility, actual search indexing, and social sharing with
real browsers/crawlers after deployment.

The original About iris photograph-and-dot reveal is restored ahead of the Faida
story; the retail image is an AI-generated illustration, not a documentary
photograph. Desktop opens the dot on scroll. Small screens, reduced-motion
settings and no JavaScript show the same content as a static image section.
The Process page uses bold scroll-drawn loops around the five phase cards,
alongside the existing progress route. The loops start partially drawn and
complete as each card enters the viewport; content and static paths do not
depend on motion support. The original poster-stroke example remains in the
reusable component.

## Flutter company app

A separate local-demo Flutter app is in `flutter_app/`; see its README for
platform setup and commands. It includes services, projects, pricing, process
and a WhatsApp brief without a backend. The Next.js website remains independent.

## Firebase preparation

The proposed web and Flutter admin architecture is documented in
`docs/firebase-integration-plan.md`. The starter `firebase/firestore.rules` permits published public content, owner-scoped client reads and trusted-admin writes on specific paths. It must be reviewed, validated and tested with the Firebase emulator before deployment; other paths are denied. Firebase is not connected or deployed; the
website still uses its WhatsApp brief and the web admin remains a development-only local demo.
The Flutter company app now includes a static admin design preview, not a
secure login. No real customer records should be entered into either preview.

On narrow screens the Home journey now begins with the orange
brand-story chapters, followed by the existing static studio introduction;
the desktop WebGL story is unchanged. The mobile illustration is an SVG
interpretation rather than the desktop shader. Reduced-motion users keep the
shorter static introduction, and the mobile chapters remain readable without
JavaScript. Scroll effects are progressive enhancements.

### Workspace sidebar

The local demo workspace sidebar can be collapsed with the header control or
Ctrl/⌘+B. On desktop, drag its edge (or use the focused separator's arrow keys)
to resize it; Enter or double-click folds it. The width and folded state are
stored in this browser only. On phones, use the menu button or swipe in from
the left edge; swipe left, press Escape, or tap the backdrop to close it.
This is an adaptation of the supplied Hairline sidebar interaction, not the
Hairline registry component, and does not add accounts or synced workspaces.

The acknowledgement email uses the Altraware logo from the public site over HTTPS;
set `NEXT_PUBLIC_SITE_URL` to the public production origin before enabling sending.
The local preview loads the logo from the same site. Some mail clients block
remote images, so the wordmark and alt text remain visible as fallbacks.

## Production-readiness notes

- `/admin`, `/admin/workspace`, and `/admin/email-preview` are disabled in production builds, not protected by a login. The `/portal` is a public fictional demo. Do not collect sensitive records in these demos.
- Firebase is not connected. Rules depend on a trusted `admin` custom claim and reviewed collection schemas; never let users assign their own claims. Run emulator tests for unauthenticated, other-user, revoked and admin requests before deploying.
- `/privacy` and `/terms` describe the current demo flow and require owner/legal review before they are relied on as production policies. Configure retention, vendors and a process for requests before handling real enquiries.
- Robots exclusions are crawler instructions, not access control. The sitemap contains only public routes.
- The WhatsApp brief stays in browser memory until the visitor opens WhatsApp and explicitly sends it. The acknowledgement checkbox starts unchecked; it is not a substitute for legal review.
- Local illustrations use WebP and image containers reserve layout space. This does not establish zero CLS: measure real pages and devices with Lighthouse/field metrics before release.
