import Link from "next/link";
import { pageSeo } from "@/lib/seo";
import { SITE_INFO } from "@/data/altraware";
import styles from "../legal/legal.module.css";

export const metadata = pageSeo("/privacy", "Privacy notice", "How the Altraware website handles project enquiries and browser preferences.");
export default function PrivacyPage() {
  return <main className={styles.page}><p className={styles.eyebrow}>ALTRAWARE · PRIVACY</p><h1>Privacy notice.</h1><p className={styles.intro}>How this website currently handles information and how to contact us with a privacy question.</p>
    <div className={styles.notice}>This notice describes the current website and is subject to review as services change. It is not a substitute for a project-specific data agreement.</div>
    <section><h2>Project enquiries</h2><p>The project brief is prepared in your browser. It is not submitted to our website or emailed automatically. If you choose to open WhatsApp, the prepared information is passed to WhatsApp; you can review the message and choose whether to send it. Avoid sending passwords, financial records or other sensitive information.</p></section>
    <section><h2>Browser preferences</h2><p>The site uses browser local storage to remember choices such as theme and currency. A local demo workspace, where available, also stores demo data on that device. Do not put private client data in a demo.</p></section>
    <section><h2>External services</h2><p>Our site is hosted by a third party and loads some images or links from other services. Those providers may receive technical information such as your IP address when your browser connects. WhatsApp and other external sites have their own privacy notices and controls.</p></section>
    <section><h2>Questions and requests</h2><p>Contact <a href={`mailto:${SITE_INFO.email}`}>{SITE_INFO.email}</a> with questions about information you have shared. The way we respond depends on the nature of the request and the applicable arrangements. See also our <Link href="/terms">terms</Link>.</p></section>
  </main>;
}
