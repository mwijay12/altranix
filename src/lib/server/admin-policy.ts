/** Explicitly approved by the site owner. Change only with their authorization. */
export const APPROVED_ADMIN_EMAILS = Object.freeze([
  "davidbyanmwijage@gmail.com",
  "altrawaretechnology@gmail.com",
  "clemencengunda08@gmail.com",
]);
export function isApprovedAdminGoogleToken(token: {email?:unknown; email_verified?:unknown; firebase?:{sign_in_provider?:unknown}}): boolean {
  return token.email_verified === true && typeof token.email === "string" &&
    APPROVED_ADMIN_EMAILS.includes(token.email.trim().toLowerCase()) && token.firebase?.sign_in_provider === "google.com";
}
