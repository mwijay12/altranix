"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, MessageCircle, Sparkles, X } from "lucide-react";
import styles from "./PublicAiChat.module.css";

type Message = { role: "user" | "assistant"; content: string };

export function PublicAiChat() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const visible = !pathname.startsWith("/admin") && pathname !== "/portal" && pathname !== "/app-preview";
  useEffect(() => {
    if (!open || !visible) return;
    inputRef.current?.focus();
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); launcherRef.current?.focus(); } };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open, visible]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [messages, busy, open]);
  async function send(event: FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next); setInput(""); setBusy(true); setError("");
    try {
      const res = await fetch("/api/ai/public-chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-10) }), signal: AbortSignal.timeout(30000),
      });
      const data = await res.json() as { ok?: boolean; content?: string; error?: string };
      if (!res.ok || !data.ok || !data.content) throw new Error(data.error || "The assistant is unavailable right now.");
      setMessages(current => [...current, { role: "assistant", content: data.content! }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The assistant is unavailable right now.");
    } finally { setBusy(false); }
  }
  if (!visible) return null;
  return <div className={styles.root}>
    {open && <section className={styles.panel} role="dialog" aria-label="Chat with Altraware AI assistant">
      <header className={styles.header}><span className={styles.avatar}><Sparkles size={20}/></span><div><strong>Altraware AI</strong><small>Your studio guide · EN / SW</small></div><button type="button" aria-label="Close chat" onClick={() => { setOpen(false); launcherRef.current?.focus(); }}><X size={20}/></button></header>
      <div className={styles.thread} aria-live="polite"><div className={styles.bot}>Habari! 👋 Ask me about our services, projects or starting prices. How can I help?</div>{messages.map((message, i) => <div key={i} className={message.role === "user" ? styles.user : styles.bot}>{message.content}</div>)}{busy && <div className={styles.bot}>Thinking…</div>}{error && <div role="alert" className={styles.error}>{error} <a href="/contact">Contact us</a>.</div>}<div ref={endRef}/></div>
      {!messages.length && <div className={styles.suggestions}><button type="button" onClick={() => { setInput("What services do you offer?"); inputRef.current?.focus(); }}>Services</button><button type="button" onClick={() => { setInput("What are your starting prices?"); inputRef.current?.focus(); }}>Pricing</button></div>}
      <div className={styles.privacy}>Messages are sent to an AI provider. Please don’t share sensitive information. <a href="/privacy">Privacy</a></div>
      <form onSubmit={send} className={styles.form}><input ref={inputRef} aria-label="Your message" value={input} maxLength={1200} onChange={event => setInput(event.target.value)} placeholder="Ask us anything…"/><button aria-label="Send message" disabled={busy || !input.trim()}><ArrowUp size={19}/></button></form>
    </section>}
    <button ref={launcherRef} className={styles.launcher} type="button" onClick={() => setOpen(value => !value)} aria-label={open ? "Close AI chat" : "Open AI chat"} aria-expanded={open}><span>{open ? <X size={20}/> : <MessageCircle size={20}/>}</span><strong>{open ? "Close" : "Ask Altraware AI"}</strong></button>
  </div>;
}
