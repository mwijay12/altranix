import Link from "next/link";
import { pageSeo } from "@/lib/seo";
import { SITE_INFO } from "@/data/altraware";
import styles from "../legal/legal.module.css";

export const metadata = pageSeo("/privacy", "Privacy notice", "How the Altraware website handles project enquiries and browser preferences.");
export default function PrivacyPage() {
  return <main className={styles.page}><p className={styles.eyebrow}>ALTRAWARE · PRIVACY</p><h1>Privacy notice.</h1><p className={styles.intro}>How this website currently handles information and how to contact us with a privacy question.</p>
    <div className={styles.notice}>This notice describes the current website and is subject to review as services change. It is not a substitute for a project-specific data agreement.</div>
    <section><h2>Project enquiries and data minimisation</h2><p>When you submit a project brief with consent, the details are sent to our website, stored in Firestore and may be emailed to you and our team. If you choose to open WhatsApp, the prepared information is passed to WhatsApp; you can review the message and choose whether to send it. Please share only what is needed to discuss your project; avoid passwords, financial records or other sensitive information.</p></section>
    <section><h2>Client projects and documents</h2><p>When you use the client portal or work with us, we may process your account and contact details, project information, invoices, agreements and electronic signature records to authenticate access and manage the project. Some records may be handled by our hosting, authentication and database providers. Share only what is needed; do not send passwords or unnecessary sensitive information. Any project-specific data processing arrangements should be agreed separately.</p></section>
    <section><h2>Notifications</h2><p>Browser notifications are optional and require your permission. If enabled, a device token may be stored to deliver updates; you can disable notifications in the portal or your browser settings. Updates may also be available in the portal without enabling notifications.</p></section>
    <section><h2>Browser preferences</h2><p>The site uses browser local storage to remember choices such as theme and currency. A local demo workspace, where available, also stores demo data on that device. Do not put private client data in a demo.</p></section>
    <section><h2>AI assistant</h2><p>If you use the AI assistant, your conversation is sent to our server and an external AI provider to generate a response. Do not share passwords, financial records or sensitive personal information. Responses can be incorrect; check important details with our team.</p></section>
    <section><h2>External services</h2><p>We do not intentionally use hidden marketing trackers on this website. Our site is hosted by a third party and loads some images or links from other services. Those providers may receive technical information such as your IP address when your browser connects. WhatsApp and other external sites have their own privacy notices and controls.</p></section>
    <section><h2>Questions and requests</h2><p>Contact <a href={`mailto:${SITE_INFO.email}`}>{SITE_INFO.email}</a> to ask about access to, correction of, or deletion of personal information you have shared. We will consider requests under applicable Tanzanian data protection law, including the Personal Data Protection Act 2022, and may need to verify your identity or retain information where legally required. See also our <Link href="/terms">terms</Link>.</p></section>
  </main>;
}
