# Firebase integration plan — not connected yet

Altraware's public website and Flutter company screens remain available. The
Flutter app also contains an **unprotected, static admin design preview**; it
has no real data, sign-in, write actions or sync. The existing web workspace
is a local-storage demo, disabled in production builds until server-side authentication exists. The contact form still prepares a WhatsApp
message. None of these is a secure admin or connected to Firebase.

## Proposed architecture, subject to review

- Use a Firebase project owned by the company, with separate development and
  production environments. Configure web and Flutter apps with the official
  Firebase SDK tooling; public Firebase configuration identifies a project and
  is not an authorization mechanism. Never commit service-account keys, admin
  credentials or SMTP secrets.
- Use Firebase Authentication for staff and enforce authorized roles on the
  server and in Firestore security rules. An allowlisted email in the UI alone
  is not security; assign admin privileges only through a trusted admin process.
  Plan account recovery, revocation, MFA and audit logging before launch.
- For public briefs, use a trusted backend endpoint with server-side validation,
  rate limits, abuse protection and idempotency. Save successfully before
  acknowledging receipt; enqueue email separately, and report failures honestly.
  Do not give anonymous clients broad Firestore writes. Keep the current
  WhatsApp path until the new flow is actually available.
- Define ownership and tenant access for briefs, projects, clients, tasks and
  documents before enabling sync. Firebase security rules must validate access
  and the allowed fields. Do not expose sensitive records through public storage
  or client-side filters. The starter `firebase/firestore.rules` is a restricted role-based template, not a complete production policy. It permits explicit published content, UID-scoped client reads and trusted-admin writes only. Do not deploy it until the schema, field validation and emulator tests are approved.
- Use Firebase Emulator Suite to test unauthenticated, staff, other-user and
  revoked-role reads and writes; include cross-user ID changes and attachment
  access. Test backups and restores, deletion/retention workflows, offline sync
  conflicts, retries and duplicate submissions before collecting real data.
- The current web workspace stores demo data in the browser; migration to cloud
  requires an explicit, reviewed import and conflict strategy. No automatic
  upload of the existing local data should occur. The phone's bookmarks are
  local and are not shared.
- Confirm applicable privacy, data residency, cross-border transfer and vendor
  agreements with qualified counsel. A Firebase choice alone does not establish
  legal compliance. Review Firebase products, billing and region placement with
  the owner before provisioning.

## Next step when configuration is approved

Agree on the first data flow (recommended: website brief → staff inbox), schema,
admin roles and project ownership; then configure Firebase, implement and test
rules and backend, and connect both clients incrementally. The acknowledgement
email template is prepared, but no email is sent until the backend is implemented.
