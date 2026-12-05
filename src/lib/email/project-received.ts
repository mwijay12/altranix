/** Email copy only. Sending, validation, persistence and abuse protection belong on the server. */
export type ProjectReceivedEmail = { subject: string; text: string; html: string };

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

/** Use an absolute, publicly accessible HTTPS image in delivered email. The preview can use a local root-relative image. */
function logoSource(preview: boolean): string {
  if (preview) return "/altraware-logo.png";
  const fallback = "https://altraware-test-9bu4-eight.vercel.app";
  try {
    const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || fallback);
    if (origin.protocol !== "https:") throw new Error("HTTPS required");
    return `${origin.origin}/altraware-logo.png`;
  } catch { return `${fallback}/altraware-logo.png`; }
}

/** Safe to pass as subject/text/html to a future server-side Nodemailer sendMail call. */
export function projectReceivedEmail(name: string, options: { preview?: boolean } = {}): ProjectReceivedEmail {
  const cleanName = name.trim().replace(/[\r\n\t]+/g, " ").slice(0, 100) || "there";
  const safeName = escapeHtml(cleanName);
  const logo = escapeHtml(logoSource(options.preview === true));
  const subject = "We’ve received your project brief | Altraware";
  const text = `Hi ${cleanName},\n\nThank you for reaching out to Altraware. We’ve received your project brief, and our team will review it and get back to you soon.\n\nEvery good project starts with a conversation. We look forward to learning more about your idea and discussing the next steps together.\n\nTalk soon,\nThe Altraware team\nDar es Salaam, Tanzania\naltrawaretechnology@gmail.com`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head><body style="margin:0;padding:0;background:#f1eee9;color:#171819;font-family:Arial,Helvetica,sans-serif"><div style="display:none;font-size:1px;line-height:1px;max-height:0;overflow:hidden;opacity:0">Thank you for getting in touch. Our team will review your brief and reach out soon.</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1eee9"><tr><td align="center" style="padding:32px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden"><tr><td style="background:#141719;padding:30px 34px;color:#fff"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="64" height="50" align="center" valign="middle" style="background:#fff9f2;border-radius:12px"><img src="${logo}" alt="Altraware logo" width="54" style="display:block;width:54px;height:auto;border:0"></td><td style="padding-left:14px;color:#ffffff;font-size:18px;font-weight:bold;letter-spacing:.5px">altraware<span style="color:#ff875b">.</span></td></tr></table><p style="color:#c9bfba;font-size:11px;letter-spacing:2px;margin:30px 0 12px">PROJECT BRIEF · RECEIVED</p><h1 style="font-size:36px;line-height:1.1;letter-spacing:-1px;margin:0;font-weight:600">A good idea deserves<br><span style="color:#ff956d">a good conversation.</span></h1></td></tr><tr><td style="padding:34px;color:#282928;font-size:16px;line-height:1.7"><p style="margin:0 0 20px">Hi ${safeName},</p><p style="margin:0 0 20px">Thank you for reaching out to Altraware. <strong>We’ve received your project brief</strong>, and our team will review it and get back to you soon.</p><p style="margin:0 0 26px">Every good project starts with a conversation. We look forward to learning more about your idea and discussing the next steps together.</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f3ef;border-left:3px solid #e84a27"><tr><td style="padding:18px 20px"><span style="font-size:11px;letter-spacing:1px;color:#aa4d2e;font-weight:bold">WHAT HAPPENS NEXT</span><p style="margin:7px 0 0;font-size:14px;line-height:1.6;color:#4d4844">We’ll review your brief and reach out to continue the conversation.</p></td></tr></table><p style="margin:28px 0 0">Talk soon,<br><strong>The Altraware team</strong></p></td></tr><tr><td style="border-top:1px solid #e9e3de;padding:22px 34px;color:#766f69;font-size:12px;line-height:1.7">DAR ES SALAAM · TANZANIA<br><a href="mailto:altrawaretechnology@gmail.com" style="color:#a63d20;text-decoration:underline">altrawaretechnology@gmail.com</a></td></tr></table><p style="font-size:11px;color:#766f69;max-width:550px;line-height:1.5">You’re receiving this message because you contacted Altraware about a project.</p></td></tr></table></body></html>`;
  return { subject, text, html };
}
