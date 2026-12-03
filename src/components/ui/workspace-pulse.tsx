"use client";

import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { money, workspacePulse, type ProjectStatus, type Workspace } from "./admin-data";
import styles from "./workspace-pulse.module.css";

type Props = {
  workspace: Workspace;
  onTasks: () => void;
  onDocuments: () => void;
  onStage: (status: ProjectStatus) => void;
};

/** Each dot field is decorative; the exact, current values are always visible as text. */
function DotRing({ fraction }: { fraction: number }) {
  const lit = Math.round(Math.max(0, Math.min(1, fraction)) * 40);
  return <svg viewBox="0 0 128 128" className={styles.ring} aria-hidden="true">{Array.from({ length: 40 }, (_, i) => {
    const a = i * Math.PI * 2 / 40 - Math.PI / 2;
    return <circle key={i} cx={64 + 51 * Math.cos(a)} cy={64 + 51 * Math.sin(a)} r={i < lit ? 3.5 : 2.3} className={i < lit ? styles.ringLit : styles.ringIdle} style={{ "--i": i } as CSSProperties}/>;
  })}</svg>;
}

function DotBar({ fraction }: { fraction: number }) {
  const lit = Math.round(Math.max(0, Math.min(1, fraction)) * 20);
  return <span className={styles.dots} aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} className={i < lit ? styles.dotLit : ""} style={{ "--i": i } as CSSProperties} />)}</span>;
}

export function WorkspacePulse({ workspace, onTasks, onDocuments, onStage }: Props) {
  const data = workspacePulse(workspace);
  const taskShare = data.tasks.total ? data.tasks.done / data.tasks.total : 0;
  const paymentShare = data.invoices.invoiced ? data.invoices.paid / data.invoices.invoiced : 0;
  return <section className={styles.section} aria-labelledby="workspace-pulse-heading">
    <div className={styles.sectionHead}><div><p className={styles.eyebrow}>THE STUDIO IN DOTS <span>✳</span></p><h2 id="workspace-pulse-heading">A little more clarity.</h2><p>Live summaries of the records saved in this workspace.</p></div><span className={styles.live}><i/> LOCAL WORKSPACE</span></div>
    <div className={styles.grid}>
      <article className={`${styles.card} ${styles.taskCard}`}>
        <div className={styles.cardHead}><h3><i/>Task progress</h3><span>01 / WORK</span></div>
        <div className={styles.taskBody}><div className={styles.ringWrap}><DotRing fraction={taskShare}/><div className={styles.ringValue}><strong>{data.tasks.total ? `${Math.round(taskShare * 100)}%` : "—"}</strong><small>completed</small></div></div><div className={styles.taskCopy}><strong>{data.tasks.done} <span>/ {data.tasks.total}</span></strong><p>tasks completed</p><small>{data.tasks.total ? `${data.tasks.total - data.tasks.done} still open` : "No tasks yet"}</small></div></div>
        <button className={styles.cardLink} onClick={onTasks}>View tasks <ArrowUpRight size={16}/></button>
      </article>
      <article className={`${styles.card} ${styles.stageCard}`}>
        <div className={styles.cardHead}><h3><i/>Project stages</h3><span>02 / PIPELINE</span></div>
        <div className={styles.stageIntro}><strong>{data.projects}</strong><span> {data.projects === 1 ? "project" : "projects"}<br/>across your pipeline</span></div>
        <div className={styles.stages}>{data.stages.map(({ status, count }) => <button key={status} onClick={() => onStage(status)}><span className={styles.stageLabel}><span>{status}</span><strong>{count}</strong></span><DotBar fraction={data.projects ? count / data.projects : 0}/></button>)}</div>
        <p className={styles.footnote}>Select a stage to view its projects.</p>
      </article>
      <article className={`${styles.card} ${styles.invoiceCard}`}>
        <div className={styles.cardHead}><h3><i/>Invoice payments</h3><span>03 / FINANCE</span></div>
        <div className={styles.invoiceBody}><span className={styles.invoiceCaption}>RECORDED AS PAID</span><strong>{money(data.invoices.paid)}</strong><p>of {money(data.invoices.invoiced)} invoiced</p><DotBar fraction={paymentShare}/><div className={styles.invoiceMeta}><span>{data.invoices.invoiced ? `${Math.round(paymentShare * 100)}% paid` : "No invoice value yet"}</span><span>{data.invoices.count} {data.invoices.count === 1 ? "invoice" : "invoices"}</span></div></div>
        <p className={styles.financeNote}>Based on manually recorded payments, not bank data.</p><button className={styles.cardLink} onClick={onDocuments}>View documents <ArrowUpRight size={16}/></button>
      </article>
    </div>
  </section>;
}
