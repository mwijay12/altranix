"use client";
import { useEffect, useState } from "react";
import { ContractAdmin } from "./contract-admin";
import { motion, useReducedMotion } from "motion/react";
import { SPRING_SNAPPY } from "@/lib/motion";
import { FilePlus2, Plus, Printer, Save, Trash2 } from "lucide-react";
import { type Client, type Quote, type Project, type DocumentDraft, type LineItem, documentTotals, normalizeDocument, paymentSummary, money, terms, uid } from "./admin-data";
import s from "./admin.module.css";

function newDocument(project?: Project): DocumentDraft {
  return { id: uid(), number: `ALT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`, clientId: project?.clientId ?? "", project: project?.name ?? "", description: "", amount: 0, date: new Date().toISOString().slice(0, 10), dueDate: "", kind: "quotation", terms, items: [{ id: uid(), description: project?.service ?? "Design and development services", quantity: 1, unitPrice: project?.value ?? 0 }], discount: 0, taxRate: 0, payments: [] };
}
export function Documents({ quotes, clients, projects, save, remove, studio, onDirtyChange, initialProject, cloudSaved }: { cloudSaved: boolean; initialProject?: Project; quotes: Quote[]; clients: Client[]; projects: Project[]; save: (q: Quote) => void; remove: (id: string) => void; studio: string; onDirtyChange: (dirty: boolean) => void }) {
  const reduced = useReducedMotion();
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [draft, setDraft] = useState<DocumentDraft>(() => newDocument(initialProject));
  const [baseline, setBaseline] = useState(() => initialProject ? "" : JSON.stringify(draft));
  const [message, setMessage] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentNote, setPaymentNote] = useState("");
  const client = clients.find(c => c.id === draft.clientId);
  const totals = documentTotals(draft);
  const payment = paymentSummary(totals.total, draft.payments);
  const saved = quotes.some(q => q.id === draft.id);
  const dirty = JSON.stringify(draft) !== baseline;
  useEffect(() => { onDirtyChange(dirty); }, [dirty, onDirtyChange]);
  const set = <K extends keyof DocumentDraft>(key: K, value: DocumentDraft[K]) => { setDraft(d => ({ ...d, [key]: value })); setMessage(""); };
  const setItem = (id: string, patch: Partial<LineItem>) => { setDraft(d => ({ ...d, items: d.items.map(item => item.id === id ? { ...item, ...patch } : item) })); setMessage(""); };
  const uploadClientLogo = async (file?: File) => {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 4 * 1024 * 1024) { setMessage("Choose a PNG or JPG under 4 MB."); return; }
    try {
      const bitmap = await createImageBitmap(file);
      try {
        if (bitmap.width * bitmap.height > 25000000) throw new Error("Image is too large.");
        const scale = Math.min(1, 480 / bitmap.width, 300 / bitmap.height), canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d"); if (!context) throw new Error("Image conversion unavailable.");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height); const png = canvas.toDataURL("image/png");
        if (png.length > 120000) throw new Error("Logo is too detailed. Try a smaller or simpler image.");
        set("clientLogo", png);
      } finally { bitmap.close(); }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not read this logo."); }
  };
  const replace = (next: DocumentDraft) => { if (dirty && !window.confirm("Discard unsaved changes to this document?")) return; setDraft(next); setBaseline(JSON.stringify(next)); setMessage(""); setPaymentAmount(""); setPaymentNote(""); };
  const valid = () => {
    if (!client || !draft.project.trim() || !draft.number.trim() || !draft.date || !draft.items.length || draft.items.some(i => !i.description.trim() || !Number.isFinite(i.quantity) || i.quantity <= 0 || !Number.isFinite(i.unitPrice) || i.unitPrice < 0) || !Number.isFinite(draft.discount) || draft.discount < 0 || draft.discount > totals.subtotal || !Number.isFinite(draft.taxRate) || draft.taxRate < 0 || draft.taxRate > 100 || !Number.isFinite(totals.total) || totals.total <= 0) { setMessage("Choose a client and complete the document details. Items need a description and positive quantity; the total must be positive, discount cannot exceed subtotal, and tax must be 0–100%."); return false; }
    if (draft.offer && (!draft.offer.label.trim() || draft.offer.originalPrice <= totals.total)) { setMessage("For an offer, enter a label and a genuine original price above the final total, or remove the offer."); return false; }
    if (draft.kind !== "invoice" && draft.payments.length) { setMessage("Remove recorded payments before changing the document type."); return false; }
    if (payment.balance < 0) { setMessage("The total cannot be lower than payments already recorded."); return false; }
    if (draft.kind === "invoice" && draft.dueDate && draft.dueDate < draft.date) { setMessage("The due date cannot be before the invoice date."); return false; }
    if (quotes.some(q => q.id !== draft.id && q.number.trim().toLowerCase() === draft.number.trim().toLowerCase())) { setMessage("That document number is already in use. Choose a unique number."); return false; }
    return true;
  };
  const saveDraft = () => { if (!valid()) return; const next = { ...draft, number: draft.number.trim(), project: draft.project.trim(), description: draft.items.map(i => i.description).join(", "), amount: totals.total }; save(next); setDraft(next); setBaseline(JSON.stringify(next)); setMessage(`${draft.kind === "invoice" ? "Invoice" : "Quotation"} queued for cloud sync. Check the cloud status above.`); };
  const print = () => { if (valid()) window.print(); else setMobileTab("edit"); };
  const createInvoice = () => {
    if (dirty || !saved || draft.kind !== "quotation") return;
    const fresh = newDocument();
    const next: DocumentDraft = { ...draft, id: fresh.id, number: `INV-${new Date().getFullYear()}-${fresh.id.replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase()}`, date: fresh.date, kind: "invoice", dueDate: "", payments: [], terms: "Payment terms and due date are to be agreed with the client." };
    setDraft(next); setBaseline(""); setMessage("Invoice draft created. Review its number, terms and due date, then save.");
  };
  const recordPayment = () => {
    const amount = Number(paymentAmount);
    if (!saved || dirty || draft.kind !== "invoice") { setMessage("Save the invoice before recording a payment."); return; }
    if (!Number.isSafeInteger(amount) || amount <= 0 || amount > payment.balance || !paymentDate) { setMessage("Enter a date and a whole-shilling payment greater than zero and no more than the balance."); return; }
    const next = { ...draft, payments: [...draft.payments, { id: uid(), amount, date: paymentDate, note: paymentNote.trim() }] };
    save(next); setDraft(next); setBaseline(JSON.stringify(next)); setPaymentAmount(""); setPaymentNote(""); setMessage("Payment record queued for cloud sync. No money was transferred.");
  };
  const removePayment = (id: string) => {
    if (!saved || dirty) { setMessage("Save or discard invoice edits before removing a payment."); return; }
    if (!window.confirm("Remove this payment record? This does not issue a refund.")) return;
    const next = { ...draft, payments: draft.payments.filter(p => p.id !== id) };
    save(next); setDraft(next); setBaseline(JSON.stringify(next)); setMessage("Payment record removed. No refund was issued.");
  };
  const selectQuote = (q: Quote) => replace(normalizeDocument(q));
  const label = draft.kind === "invoice" ? "Invoice" : "Quotation";
  return <>
    <div className={s.pageHead}><div><p className={s.kicker}>CLIENT DOCUMENTS</p><h1>Documents<span>.</span></h1><p>Create a clear quotation or invoice, ready to share.</p></div><button className={s.primary} onClick={print}><Printer size={17}/> Print / Save PDF</button></div>
    <div className={s.infoBar}>Save before leaving this page. Saved documents sync to the shared workspace; check the cloud status above. Confirm the tax rate, terms and payment details with your client before sending.</div>
    <div className={s.docTabs} role="group" aria-label="Document view">{([ ["edit", "Edit document"], ["preview", "Live A4 preview"] ] as const).map(([id, label]) => <button type="button" key={id} aria-pressed={mobileTab === id} onClick={() => setMobileTab(id)}>{mobileTab === id && <motion.i aria-hidden="true" layoutId="doc-mobile-tab" transition={reduced ? {duration:0} : SPRING_SNAPPY}/>} {label}</button>)}</div>
    <div className={s.documentLayout} data-mobile-tab={mobileTab}><div className={s.documentControls}>
      <section className={s.panel}><div className={s.panelHead}><div><h2>Saved documents</h2><p>{quotes.length} in the workspace</p></div><button className={s.secondary} onClick={() => replace(newDocument())}><FilePlus2 size={16}/> New</button></div>
        {quotes.length ? <div className={s.quoteList}>{quotes.map(q => <div key={q.id} className={s.quoteRow}><button className={`${s.quoteSelect} ${q.id === draft.id ? s.quoteSelected : ""}`} onClick={() => selectQuote(q)}><strong>{q.number} · {q.kind === "invoice" ? "Invoice" : "Quotation"}</strong><span>{q.project} · {money(q.amount)}{q.kind === "invoice" ? ` · ${paymentSummary(q.amount, q.payments ?? []).status}` : ""}</span></button><button className={s.iconButton} aria-label={`Delete document ${q.number}`} onClick={() => { if (window.confirm(`Delete ${q.number}? This cannot be undone.`)) { remove(q.id); if (draft.id === q.id) { const next = newDocument(); setDraft(next); setBaseline(JSON.stringify(next)); } setMessage("Document deleted."); } }}><Trash2 size={16}/></button></div>)}</div> : <p className={s.empty}>No saved documents yet. Complete the form below and save one.</p>}
      </section>
      <section className={s.panel}><div className={s.panelHead}><div><span className={s.kicker}>THE DETAILS</span><h2>Edit document</h2><p>Changes appear in the preview as you type. {dirty ? "Unsaved changes." : "No unsaved changes."}</p></div></div><div className={s.form}>
        <label>Document type<select value={draft.kind} onChange={e => set("kind", e.target.value as DocumentDraft["kind"])}><option value="quotation" disabled={draft.payments.length > 0}>Quotation</option><option value="invoice">Invoice</option></select></label>
        <label>Client<select value={draft.clientId} onChange={e => set("clientId", e.target.value)}><option value="">Choose a client</option>{clients.map(c => <option key={c.id} value={c.id}>{c.organisation} · {c.name}</option>)}</select></label>
        <label>Document number<input value={draft.number} maxLength={40} onChange={e => set("number", e.target.value)}/></label>
        <label>Date<input type="date" value={draft.date} onChange={e => set("date", e.target.value)}/></label>
        {draft.kind === "invoice" && <label>Due date <span>optional</span><input type="date" value={draft.dueDate} onChange={e => set("dueDate", e.target.value)}/></label>}
        <label className={s.full}>Client logo (PNG or JPG, optional)<input type="file" accept="image/png,image/jpeg" onChange={e => { const file=e.target.files?.[0];e.target.value="";void uploadClientLogo(file); }}/><span>Resized locally; logo is included in this document and shared with its client.</span></label>{draft.clientLogo && <button type="button" className={s.secondary} onClick={() => set("clientLogo", undefined)}>Remove client logo</button>}
        <label className={s.full}>Project name<input list="admin-projects" value={draft.project} maxLength={120} onChange={e => set("project", e.target.value)} placeholder="e.g. Business website"/><datalist id="admin-projects">{projects.filter(p => !draft.clientId || p.clientId === draft.clientId).map(p => <option key={p.id} value={p.name}/>)}</datalist></label>
      </div>
      <div className={s.lineHeading}><div><h3>Services & pricing</h3><p>Amounts are in Tanzanian shillings.</p></div><button className={s.secondary} onClick={() => { set("items", [...draft.items, { id: uid(), description: "", quantity: 1, unitPrice: 0 }]); }}><Plus size={15}/> Add item</button></div>
      <div className={s.lineItems}>{draft.items.map((item, index) => <div className={s.lineItem} key={item.id}><div className={s.lineItemHead}><strong>Item {index + 1}</strong><button className={s.iconButton} aria-label={`Remove item ${index + 1}`} disabled={draft.items.length === 1} onClick={() => set("items", draft.items.filter(i => i.id !== item.id))}><Trash2 size={15}/></button></div><div className={s.form}><label className={s.full}>Description<input value={item.description} maxLength={160} onChange={e => setItem(item.id, { description: e.target.value })}/></label><label>Quantity<input type="number" min="0.01" step="0.01" max="1000000" value={item.quantity} onChange={e => setItem(item.id, { quantity: Number(e.target.value) })}/></label><label>Unit price (TZS)<input type="number" min="0" max="1000000000000" value={item.unitPrice} onChange={e => setItem(item.id, { unitPrice: Number(e.target.value) })}/></label></div><p className={s.itemAmount}>Item total <strong>{money(item.quantity * item.unitPrice)}</strong></p></div>)}</div>
      <div className={s.form}><label>Discount (TZS)<input type="number" min="0" max={totals.subtotal} value={draft.discount} onChange={e => set("discount", Number(e.target.value))}/></label><label>Tax rate (%)<input type="number" min="0" max="100" step="0.01" value={draft.taxRate} onChange={e => set("taxRate", Number(e.target.value))}/><span>Defaults to 0%; set the applicable rate.</span></label><label className={s.full}>Agreement / scope<textarea rows={9} maxLength={15000} value={draft.agreement || ""} onChange={e => set("agreement", e.target.value)} placeholder="Add scope, payment schedule, timing, responsibilities and handover terms for this client."/><span>Required for remote signing. Fill and review for each project.</span></label>
        <label className={s.full}><span><input type="checkbox" checked={!!draft.offer} onChange={e=>set("offer",e.target.checked?{originalPrice:0,label:"",expires:""}:undefined)}/> Show an optional genuine offer</span></label>
        {draft.offer && <><label>Previous price (TZS)<input type="number" min="0" value={draft.offer.originalPrice} onChange={e=>set("offer",{...draft.offer!,originalPrice:Number(e.target.value)})}/><span>Only show a real previous price higher than the final price.</span></label><label>Offer end date<input type="date" value={draft.offer.expires} onChange={e=>set("offer",{...draft.offer!,expires:e.target.value})}/></label><label className={s.full}>Offer label<input maxLength={120} value={draft.offer.label} onChange={e=>set("offer",{...draft.offer!,label:e.target.value})} placeholder="e.g. Holiday offer"/></label></>}
        <label className={s.full}>Terms & conditions<textarea rows={7} value={draft.terms} onChange={e => set("terms", e.target.value)}/><span>Suggested terms only; adjust for each agreement.</span></label></div>
      {message && <p className={s.feedback} role="status">{message}</p>}<div className={s.docActions}><button className={s.primary} onClick={saveDraft}><Save size={16}/> Save {label.toLowerCase()}</button><button className={s.secondary} onClick={print}><Printer size={16}/> Print / PDF</button>{saved && !dirty && draft.kind === "quotation" && <button className={s.secondary} onClick={createInvoice}><FilePlus2 size={16}/> Create invoice from quote</button>}</div></section>
      <ContractAdmin draft={draft} client={client} dirty={dirty} saved={saved && cloudSaved}/>
      {draft.kind === "invoice" && <section className={s.panel}><div className={s.panelHead}><div><span className={s.kicker}>PAYMENTS</span><h2>{payment.status} · {money(Math.max(0, payment.balance))} due</h2><p>Manual records only. No payment is collected or verified here.</p></div></div>
        {draft.payments.length > 0 && <div className={s.paymentsList}>{draft.payments.map(p => <div className={s.paymentRow} key={p.id}><span><strong>{money(p.amount)}</strong><small>{p.date}{p.note ? ` · ${p.note}` : ""}</small></span><button className={s.iconButton} aria-label={`Remove payment ${money(p.amount)} on ${p.date}`} onClick={() => removePayment(p.id)}><Trash2 size={16}/></button></div>)}</div>}
        {!saved || dirty ? <p className={s.feedback}>Save the invoice before recording or removing payments.</p> : payment.balance <= 0 ? <p className={s.feedback}>This invoice is fully paid according to your records.</p> : <div className={`${s.form} ${s.paymentForm}`}><label>Payment (TZS)<input type="number" min="1" step="1" max={payment.balance} value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} placeholder="Amount received"/></label><label>Payment date<input type="date" value={paymentDate} onChange={e => setPaymentDate(e.target.value)}/></label><label className={s.full}>Reference or note <span>optional</span><input maxLength={100} value={paymentNote} onChange={e => setPaymentNote(e.target.value)} placeholder="e.g. Bank transfer"/></label><button className={s.primary} onClick={recordPayment}>Record payment</button></div>}
      </section>}
    </div><div className={s.previewWrap}><div className={s.previewLabel}><span>LIVE PREVIEW</span><span>A4 · {label.toUpperCase()}</span></div><article className={s.paper}>
      <div className={s.paperTop}><div className={s.paperBrand}><img src="/altraware-logo.png" alt="Altraware logo" width="268" height="192"/><div><strong>altraware<span>.</span></strong><small>TECHNOLOGY</small></div></div><div className={s.paperTitle}>{draft.clientLogo && <img src={draft.clientLogo} alt={`${client?.organisation || "Client"} logo`} className={s.clientDocumentLogo}/>}<small>PROJECT {label.toUpperCase()}</small><strong>Let’s build<br/>something good.</strong></div></div>
      <div className={s.paperRule}/><div className={s.paperMeta}><div><small>PREPARED FOR</small><strong>{client?.organisation || "Your client"}</strong><span>{client?.name}{client?.email ? ` · ${client.email}` : ""}</span></div><div><small>{label.toUpperCase()} DETAILS</small><strong>{draft.number || "Document number"}</strong><span>{draft.date || "Date"}{draft.kind === "invoice" && draft.dueDate ? ` · Due ${draft.dueDate}` : ""}</span></div></div>
      <div className={s.paperProject}><small>PROJECT</small><h2>{draft.project || "Your next great project"}</h2><p>Thank you for considering {studio}. We look forward to bringing your vision to life.</p></div>
      <div className={s.paperTable}><div><span>DESCRIPTION / QTY × UNIT PRICE</span><span>AMOUNT</span></div>{draft.items.map(item => <div key={item.id}><strong>{item.description || "Service"}<small className={s.paperItemMeta}>{item.quantity} × {money(item.unitPrice)}</small></strong><strong>{money(item.quantity * item.unitPrice)}</strong></div>)}</div>
      <dl className={s.paperBreakdown}><div><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div><div><dt>Discount</dt><dd>− {money(totals.discount)}</dd></div><div><dt>Tax ({draft.taxRate}%)</dt><dd>{money(totals.tax)}</dd></div></dl>{draft.offer && <p className={s.offerPreview}>{draft.offer.label || "Offer"} · Was {money(draft.offer.originalPrice)}{draft.offer.expires && ` · Until ${draft.offer.expires}`}</p>}<div className={s.paperTotal}><span>Total <small>Tax calculated after discount</small></span><strong>{money(totals.total)}</strong></div>{draft.kind === "invoice" && <dl className={`${s.paperBreakdown} ${s.invoiceBalance}`}><div><dt>Payments recorded</dt><dd>− {money(payment.paid)}</dd></div><div><dt>Balance due</dt><dd>{money(Math.max(0, payment.balance))}</dd></div></dl>}
      <div className={s.paperTerms}><small>THE DETAILS</small><h3>Terms & conditions</h3><p>{draft.terms}</p></div>{draft.agreement && <div className={s.paperTerms}><small>AGREEMENT</small><h3>Scope &amp; agreement</h3><p>{draft.agreement}</p></div>}<div className={s.paperFooter}><div><strong>Let’s make it happen.</strong><span>altrawaretechnology@gmail.com · +255 792 867 427</span></div><span>DAR ES SALAAM, TANZANIA<br/>MIZIZI YA NYUMBANI.</span></div>
    </article></div></div>
  </>;
}
