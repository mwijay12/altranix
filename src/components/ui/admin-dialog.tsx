"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import s from "./admin.module.css";

export function Dialog({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => { if (dialog?.open) dialog.close(); }; }, []);
  return <dialog ref={ref} aria-label={title} className={s.dialog} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className={s.dialogHead}><div><span className={s.kicker}>ALTRAWARE WORKSPACE</span><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className={s.iconButton} onClick={onClose} aria-label="Close dialog"><X size={19}/></button></div>{children}
  </dialog>;
}
