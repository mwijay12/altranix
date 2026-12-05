# Website media management — preparation, not connected

The `/admin/media` page is a **read-only demo inventory** of known placements in
this repository, including the favicon. It does not upload, replace, delete or
publish images, and it does not list the owner's full Cloudinary library. The
existing `/admin` workspace remains an unauthenticated local-storage demo. Do not
enter sensitive information there. `DISABLE_ADMIN_DEMO=true` still disables it.

## Proposed approach once accounts are ready

1. Keep separate Firebase development and production projects. Enable Firebase
   Authentication for approved staff, require MFA where supported, and assign
   roles via a trusted server process. Never treat the client UI or a list of
   email addresses as authorization. Verify ID tokens, revocation and roles on
   every server mutation. Decide account recovery and staff revocation.
2. Store versioned placement records (stable slot ID, Cloudinary asset ID and
   URL, alt text, attribution, editor, update time) in Firestore. Only the server
   should write after authorization. The checked-in Firestore rules currently
   **deny all client access**; do not relax them without schema review and
   emulator tests. The demo's local data must not be silently imported.
3. Use **server-authorized** Cloudinary uploads, with secrets kept exclusively in
   the deployment's secret store. Enforce file-size and content limits, allowed
   image formats, ownership, quotas and rate limits; review asset rights and
   keep an audit trail. Do not expose an unrestricted unsigned upload preset.
4. Wire each actual image placement to its record on the server with a safe
   default and a publication/rollback process. Changes to the logo, social image
   and favicon also need metadata, cache invalidation and browser verification.
   Decide whether an image is decorative or needs meaningful alt text; do not
   imply generated images are documentary photos.
5. Generate the public sitemap from the same published records, after validating
   URL origins and making sure each asset is crawlable. Configure the final
   `NEXT_PUBLIC_SITE_URL`, verify the property in Google Search Console and
   submit the sitemap. Search indexing is never guaranteed.
6. Before launch test unauthorized access, revoked roles, malformed files,
   cross-origin requests, concurrent changes, cache refresh, rollback, recovery
   and billing/usage limits. Avoid collecting real client data until access
   controls and privacy practices are reviewed.

## Owner preparation

- Create Firebase and Cloudinary accounts/projects and record the non-secret
  project/cloud names. No account credentials, API secrets, service-account JSON
  or passwords should be pasted into chat or committed to the repository.
- Configure secrets directly in the deployment provider once the integration is
  implemented; use separate credentials for development and production.
- Choose the final public domain, who should have admin access, and whether
  media changes should be published immediately or reviewed first.

There is no Firebase or Cloudinary SDK, credentials, upload endpoint or
Firestore policy change in this preparation phase. No remote write is enabled.
