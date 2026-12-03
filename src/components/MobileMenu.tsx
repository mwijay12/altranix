"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import styles from "./MobileMenu.module.css";

const links = [
  ["/", "Home"], ["/about", "About the studio"], ["/services", "Services"],
  ["/platforms", "Platforms"], ["/impact", "Our work"], ["/pricing", "Pricing"],
  ["/process", "Our process"], ["/contact", "Contact"],
];

export function MobileMenu({ pathname }: { pathname?: string }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); button.current?.focus(); }
    };
    const onOutside = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node) && !button.current?.contains(event.target as Node)) setOpen(false);
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !panel.current?.contains(event.target) && !button.current?.contains(event.target)) setOpen(false);
    };
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onFocus);
    window.addEventListener("resize", onResize);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onOutside); document.removeEventListener("focusin", onFocus); window.removeEventListener("resize", onResize); };
  }, [open]);
  return <div className={styles.wrap}>
    <button ref={button} type="button" className={styles.trigger} onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls={open ? menuId : undefined} aria-label={open ? "Close navigation menu" : "Open navigation menu"}>
      <span>{open ? "Close" : "Menu"}</span>{open ? <X size={18}/> : <Menu size={18}/>}
    </button>
    {open && <div ref={panel} id={menuId} className={styles.panel}>
      <p className={styles.label}>EXPLORE ALTRAWARE <span>↗</span></p>
      <nav aria-label="Mobile navigation">{links.map(([href, label], index) => <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? "page" : undefined}><span className={styles.number}>{String(index + 1).padStart(2, "0")}</span><span>{label}</span><ArrowUpRight size={17}/></Link>)}</nav>
      <p className={styles.note}>Thoughtfully built in Dar es Salaam.</p>
    </div>}
  </div>;
}
