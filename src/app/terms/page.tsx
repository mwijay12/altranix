import Link from "next/link";
import { pageSeo } from "@/lib/seo";
import { SITE_INFO } from "@/data/altraware";
import styles from "../legal/legal.module.css";

export const metadata = pageSeo("/terms", "Website terms", "Terms for using the Altraware website and requesting a project quote.");
export default function TermsPage() {
  return <main className={styles.page}><p className={styles.eyebrow}>ALTRAWARE · TERMS</p><h1>Website terms.</h1><p className={styles.intro}>Please use this site responsibly and contact us if you need clarification about a project.</p>
    <div className={styles.notice}>Website information is general. Specific scope, payment, ownership, support and delivery terms are set out in the written agreement for each project.</div>
    <section><h2>Prices and estimates</h2><p>Displayed prices, timelines and estimates are indicative and may change with scope. A project brief or estimator is not a binding quotation or an order. We will discuss the work and confirm any agreed terms in writing.</p></section>
    <section><h2>Project agreements and handover</h2><p>Projects are governed by a written fixed quotation or agreement covering scope, deliverables, timing and payment. Our usual milestone is 50% to start and 50% at launch, subject to the agreed terms. Handover of agreed project code and intellectual property follows final payment, subject to third-party licences and the written agreement.</p></section>
    <section><h2>Domains, hosting and maintenance</h2><p>A temporary subdomain, hosting, backups, maintenance and ongoing support are provided only as agreed for the project. The parties should agree on responsibilities, costs, duration and any migration to a client-owned domain in writing. Search indexing, rankings and uninterrupted availability are not guaranteed.</p></section>
    <section><h2>Use of the website</h2><p>Do not misuse the site, attempt to interfere with its operation or send information you do not have permission to share. Access to admin areas is restricted to authorised users. Client portal access requires sign-in and may depend on email verification and service availability. Do not submit passwords or unnecessary sensitive information.</p></section>
    <section><h2>Electronic signatures</h2><p>Where available, electronic signatures record consent to a particular document version. The legal requirements for signatures and agreements vary; parties should confirm identity, authority and applicable requirements before relying on a signed document.</p></section>
    <section><h2>External links</h2><p>Third-party websites, downloads and messaging services are operated separately and may have their own terms. Review them before using those services or installing software.</p></section>
    <section><h2>Contact</h2><p>For questions, email <a href={`mailto:${SITE_INFO.email}`}>{SITE_INFO.email}</a>. Read our <Link href="/privacy">privacy notice</Link> for information about enquiries.</p></section>
  </main>;
}
