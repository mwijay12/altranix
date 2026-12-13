"use client";

import { useEffect, useId, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BriefcaseBusiness, Mail, Phone, X } from "lucide-react";
import { DURATION, EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";
import { initials, money, type Client, type Project } from "./admin-data";
import s from "./admin.module.css";
import { AdminClientUpdates } from "./admin-client-updates";

/** Native modal supplies focus containment, Escape handling and focus restoration. */
export function ClientDetail({ client, projects, onClose, onViewProjects }: { client: Client; projects: Project[]; onClose: () => void; onViewProjects: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const reduced = useReducedMotion();
  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); document.body.style.overflow = previousOverflow; };
  }, []);
  return <motion.dialog ref={dialogRef} className={s.clientDialog} aria-labelledby={headingId}
    layoutId={reduced ? undefined : `client-card-${client.id}`}
    initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduced ? { opacity: 1 } : { opacity: 0 }}
    transition={reduced ? { duration: 0 } : { layout: SPRING_SNAPPY, opacity: { duration: DURATION.ui, ease: EASE_OUT } }}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className={s.clientDialogHero}>
      <div className={s.clientDialogMark} aria-hidden="true">{initials(client.organisation)}</div>
      <button type="button" autoFocus className={`${s.iconButton} ${s.clientDialogClose}`} onClick={onClose} aria-label="Close client details"><X size={19}/></button>
      <span className={s.clientDialogEyebrow}>CLIENT PROFILE · TEAM WORKSPACE</span>
      <h2 id={headingId}>{client.organisation}</h2><p>{client.name}</p>
    </div>
    <div className={s.clientDialogBody}>
      <div className={s.clientContact}><div><Mail size={16} aria-hidden="true"/><span><small>EMAIL</small><strong>{client.email || "No email added"}</strong></span></div><div><Phone size={16} aria-hidden="true"/><span><small>PHONE</small><strong>{client.phone || "No phone added"}</strong></span></div></div>
      <AdminClientUpdates defaultEmail={client.email} />
      <div className={s.clientProjectsHead}><div><span className={s.kicker}>WORK TOGETHER</span><h3>Projects <span>{projects.length}</span></h3></div><BriefcaseBusiness size={19} aria-hidden="true"/></div>
      {projects.length ? <ul className={s.clientProjectList}>{projects.map(project => <li key={project.id}><div><strong>{project.name}</strong><small>{project.service} · {project.status}</small></div><span>{money(project.value)}</span></li>)}</ul> : <p className={s.clientEmpty}>No projects linked to this client yet.</p>}
      <button type="button" className={s.clientProjectsButton} onClick={onViewProjects}>View client projects <ArrowRight size={16}/></button>
    </div>
  </motion.dialog>;
}
