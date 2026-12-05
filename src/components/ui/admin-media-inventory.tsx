"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ImageIcon, Search, ShieldAlert } from "lucide-react";
import { MEDIA_INVENTORY } from "@/data/media-inventory";
import s from "./admin-media-inventory.module.css";

/** This is an inventory preview only. It deliberately does not accept uploads. */
export function MediaInventory() {
  const [section, setSection] = useState("All");
  const [query, setQuery] = useState("");
  const sections = ["All", ...new Set(MEDIA_INVENTORY.map(item => item.section))];
  const filtered = useMemo(() => MEDIA_INVENTORY.filter(item => (section === "All" || item.section === section) && `${item.label} ${item.section} ${item.src}`.toLowerCase().includes(query.toLowerCase().trim())), [section, query]);
  return <main className={s.page}>
    <header className={s.header}><Link href="/admin/workspace"><ArrowLeft size={17}/> Back to workspace</Link><span>ALTRAWARE · LOCAL DEMO</span></header>
    <div className={s.inner}>
      <div className={s.heading}><div><p className={s.eyebrow}>WEBSITE MEDIA · INVENTORY</p><h1>See the images<br/><em>behind your site.</em></h1><p>Browse known website image placements, from the favicon to project images.</p></div><ImageIcon size={36} aria-hidden="true"/></div>
      <div className={s.notice}><ShieldAlert size={20} aria-hidden="true"/><p><strong>Read-only demo.</strong> This inventory does not upload, replace or delete images. Firebase authentication and Cloudinary are not connected. The current workspace is not a secure admin; do not enter sensitive information.</p></div>
      <div className={s.toolbar}><label><Search size={18} aria-hidden="true"/><span className={s.srOnly}>Search media placements</span><input type="search" placeholder="Search placements" value={query} onChange={event => setQuery(event.target.value)}/></label><span aria-live="polite">{filtered.length} of {MEDIA_INVENTORY.length} placements</span></div>
      <div className={s.filters} role="group" aria-label="Filter media by section">{sections.map(item => <button type="button" key={item} aria-pressed={section === item} onClick={() => setSection(item)}>{item}</button>)}</div>
      <div className={s.grid}>{filtered.map(item => <article key={item.id} className={s.card}>
        <div className={s.thumbnail}><img src={item.src} alt="" loading="lazy" decoding="async"/></div>
        <div className={s.cardBody}><p>{item.section}</p><h2>{item.label}</h2>{item.note && <small>{item.note}</small>}<code>{item.src}</code><a href={item.src} target="_blank" rel="noreferrer">Open image ↗</a></div>
      </article>)}</div>
      {!filtered.length && <p className={s.empty}>No matching placements. Try a different search or filter.</p>}
      <p className={s.footer}>Inventory of known placements in the current codebase; it is not a complete Cloudinary library or an upload manager.</p>
    </div>
  </main>;
}
