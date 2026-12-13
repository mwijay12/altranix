"use client";
import { useState, type FormEvent } from "react";
import { Dialog } from "./admin-dialog";
import { normalizeContactPhone } from "@/lib/phone";
import { type Client, type Project, type ProjectStatus, statuses, uid } from "./admin-data";
import s from "./admin.module.css";

export function ClientForm({ client, close, save }: { client?: Client; close: () => void; save: (client: Client) => void }) {
  const [draft, setDraft] = useState<Client>(client ?? { id: uid(), name: "", organisation: "", email: "", phone: "" });
  const [phoneError, setPhoneError] = useState("");
  const set = (key: keyof Client, value: string) => setDraft(d => ({ ...d, [key]: value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const raw=draft.phone.trim(), normalized=raw ? normalizeContactPhone(raw) : "";
    // Keep an unchanged legacy value rather than silently blocking other edits.
    if(raw && !normalized && raw !== client?.phone.trim()){setPhoneError("Enter a valid phone number, with + and country code outside Tanzania.");return;}
    setPhoneError("");save({ ...draft, name: draft.name.trim(), organisation: draft.organisation.trim(), email: draft.email.trim(), phone: normalized || raw });
  };
  return <Dialog title={client ? "Edit client" : "Add a client"} subtitle="Keep the details you need in one place." onClose={close}><form onSubmit={submit} className={s.form}>
    <label>Contact name<input required maxLength={80} value={draft.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Asha Mushi" /></label>
    <label>Organisation<input required maxLength={100} value={draft.organisation} onChange={e => set("organisation", e.target.value)} placeholder="e.g. Kijani Retail Co." /></label>
    <label>Email <span>optional</span><input type="email" value={draft.email} onChange={e => set("email", e.target.value)} placeholder="hello@example.com" /></label>
    <label>Phone <span>optional</span><input type="tel" inputMode="tel" autoComplete="tel" aria-invalid={Boolean(phoneError)} aria-describedby={phoneError ? "client-phone-error" : undefined} value={draft.phone} onChange={e => {set("phone", e.target.value);setPhoneError("");}} placeholder="0712 345 678 or +255 ..." />{phoneError && <span id="client-phone-error" role="alert">{phoneError}</span>}</label>
    <div className={s.formActions}><button type="button" className={s.secondary} onClick={close}>Cancel</button><button className={s.primary} type="submit">{client ? "Save changes" : "Add client"}</button></div>
  </form></Dialog>;
}
export function ProjectForm({ project, clients, close, save }: { project?: Project; clients: Client[]; close: () => void; save: (project: Project) => void }) {
  const [draft, setDraft] = useState<Project>(project ?? { id: uid(), name: "", clientId: clients[0]?.id ?? "", service: "Website", status: "Lead", value: 0, date: new Date().toISOString().slice(0, 10), notes: "" });
  const set = (key: keyof Project, value: string | number) => setDraft(d => ({ ...d, [key]: value }));
  return <Dialog title={project ? "Edit project" : "New project"} subtitle="Track the work from first conversation to delivery." onClose={close}><form className={s.form} onSubmit={e => { e.preventDefault(); save({ ...draft, name: draft.name.trim(), service: draft.service.trim() }); }}>
    <label className={s.full}>Project name<input required maxLength={100} value={draft.name} onChange={e => set("name", e.target.value)} placeholder="What are you building?" /></label>
    <label>Client<select required value={draft.clientId} onChange={e => set("clientId", e.target.value)}><option value="">Choose a client</option>{clients.map(c => <option value={c.id} key={c.id}>{c.organisation}</option>)}</select></label>
    <label>Service<input required maxLength={80} value={draft.service} onChange={e => set("service", e.target.value)} /></label>
    <label>Status<select value={draft.status} onChange={e => set("status", e.target.value as ProjectStatus)}>{statuses.map(st => <option key={st}>{st}</option>)}</select></label>
    <label>Project value (TZS)<input required type="number" min="0" max="1000000000000" value={draft.value} onChange={e => set("value", Number(e.target.value))}/></label>
    <label>Date<input required type="date" value={draft.date} onChange={e => set("date", e.target.value)}/></label>
    <label className={s.full}>Notes <span>optional</span><textarea rows={3} value={draft.notes} onChange={e => set("notes", e.target.value)} /></label>
    {!clients.length && <p className={s.formHint}>Add a client before creating a project.</p>}
    <div className={s.formActions}><button type="button" className={s.secondary} onClick={close}>Cancel</button><button className={s.primary} type="submit" disabled={!clients.length}>{project ? "Save changes" : "Create project"}</button></div>
  </form></Dialog>;
}
