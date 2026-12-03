import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { projectReceivedEmail } from "@/lib/email/project-received";
import styles from "./preview.module.css";

export const metadata: Metadata = { title: "Email preview | Altraware", robots: { index: false, follow: false } };

export default function EmailPreview() {
  const email = projectReceivedEmail("Amina", { preview: true });
  return <main className={styles.page}>
    <div className={styles.container}>
      <Link href="/admin/workspace" className={styles.back}><ArrowLeft size={16}/> Back to workspace</Link>
      <div className={styles.heading}><div><p>ALTRAWARE · EMAIL DESIGN</p><h1>A thoughtful first reply<span>.</span></h1><p>A preview of the acknowledgement a client could receive after sending a project brief.</p></div><Mail aria-hidden="true" size={38}/></div>
      <div className={styles.notice}><strong>Preview only</strong> · No email is sent or enquiry stored. Email delivery will be connected when the backend is ready.</div>
      <div className={styles.email}><div className={styles.subject}><span>SUBJECT</span><strong>{email.subject}</strong><small>Sample recipient: Amina</small></div><iframe title="Project brief acknowledgement email preview" sandbox="" srcDoc={email.html} className={styles.frame}/></div>
    </div>
  </main>;
}
