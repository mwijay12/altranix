export type ProjectStatus = "Lead" | "In progress" | "In review" | "Completed";
export type Client = { id: string; name: string; email: string; phone: string; organisation: string };
export type Project = { id: string; name: string; clientId: string; service: string; status: ProjectStatus; value: number; date: string; notes: string };
export type LineItem = { id: string; description: string; quantity: number; unitPrice: number };
export type Payment = { id: string; amount: number; date: string; note: string };
export type Quote = { id: string; number: string; clientId: string; project: string; description: string; amount: number; date: string; terms: string; kind?: "quotation" | "invoice"; dueDate?: string; items?: LineItem[]; discount?: number; taxRate?: number; payments?: Payment[]; clientLogo?: string; agreement?: string; offer?: { originalPrice: number; label: string; expires: string } };
export type DocumentDraft = Quote & { kind: "quotation" | "invoice"; dueDate: string; items: LineItem[]; discount: number; taxRate: number; payments: Payment[] };
export type TaskStatus = "To do" | "In progress" | "Done";
export type Task = { id: string; title: string; projectId: string; status: TaskStatus; dueDate: string; notes: string };
export const taskStatuses: TaskStatus[] = ["To do", "In progress", "Done"];
export type Workspace = { tasks?: Task[]; clients: Client[]; projects: Project[]; quotes: Quote[]; theme: "light" | "dark"; studio: string };
export const statuses: ProjectStatus[] = ["Lead", "In progress", "In review", "Completed"];
export const terms = "A 50% deposit is due before work begins, with the balance due before launch.\nThe scope, deliverables and timeline will be agreed in writing before work starts.\nThis quotation is valid for 14 days. Work outside the agreed scope will be quoted separately.\nTimely content and feedback help us keep the project on schedule.";
export const sampleWorkspace: Workspace = {
  studio: "Altraware Technology", theme: "light", quotes: [],
  tasks: [
    { id: "t1", title: "Confirm project scope", projectId: "p1", status: "In progress", dueDate: "", notes: "Review the deliverables with the client." },
    { id: "t2", title: "Review website designs", projectId: "p2", status: "To do", dueDate: "", notes: "" },
    { id: "t3", title: "Prepare handover notes", projectId: "p4", status: "Done", dueDate: "", notes: "" },
  ],
  clients: [
    { id: "c1", name: "Asha Mushi", organisation: "Kijani Retail Co.", email: "asha@example.com", phone: "+255 700 000 001" },
    { id: "c2", name: "Juma Mbele", organisation: "Bright Future Academy", email: "juma@example.com", phone: "+255 700 000 002" },
    { id: "c3", name: "Neema Mrema", organisation: "Afya Care Centre", email: "neema@example.com", phone: "+255 700 000 003" },
    { id: "c4", name: "Zuri Hassan", organisation: "Zuri Home & Living", email: "zuri@example.com", phone: "+255 700 000 004" },
  ],
  projects: [
    { id: "p1", name: "Retail management system", clientId: "c1", service: "Business system", status: "In progress", value: 2800000, date: "2026-10-12", notes: "Checkout and stock management." },
    { id: "p2", name: "School website redesign", clientId: "c2", service: "Website", status: "In review", value: 850000, date: "2026-10-20", notes: "A new website for the academy." },
    { id: "p3", name: "Care centre platform", clientId: "c3", service: "Web application", status: "In progress", value: 3400000, date: "2026-11-04", notes: "Attendance and daily records." },
    { id: "p4", name: "Online storefront", clientId: "c4", service: "E-commerce", status: "Completed", value: 1200000, date: "2026-09-18", notes: "Online catalogue and storefront." },
  ],
};
export const money = (amount: number) => `TSh ${new Intl.NumberFormat("en-TZ", { maximumFractionDigits: 0 }).format(amount)}`;
export const initials = (value: string) => value.trim().split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase()).join("") || "?";
export const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** Older single-amount quotations remain editable after upgrading. */
export function normalizeDocument(q: Quote): DocumentDraft {
  return { ...q, kind: q.kind ?? "quotation", dueDate: q.dueDate ?? "", items: q.items?.map(item => ({ ...item })) ?? [{ id: `legacy-${q.id}`, description: q.description, quantity: 1, unitPrice: q.amount }], discount: q.discount ?? 0, taxRate: q.taxRate ?? 0, payments: q.payments?.map(payment => ({ ...payment })) ?? [] };
}
export function documentTotals(doc: Pick<DocumentDraft, "items" | "discount" | "taxRate">) {
  const subtotal = doc.items.reduce((sum, item) => sum + Math.round(item.quantity * item.unitPrice), 0);
  const discount = doc.discount;
  const tax = Math.round((subtotal - discount) * doc.taxRate / 100);
  return { subtotal, discount, tax, total: subtotal - discount + tax };
}
export function paymentSummary(total: number, payments: Payment[]) {
  const paid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const balance = total - paid;
  const status = paid === 0 ? "Unpaid" : balance <= 0 ? "Paid" : "Part paid";
  return { paid, balance, status } as const;
}
const text = (v: unknown): v is string => typeof v === "string";
const finiteNonNegative = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
export function isWorkspace(value: unknown): value is Workspace {
  if (!value || typeof value !== "object") return false;
  const w = value as Workspace;
  return text(w.studio) && (w.theme === "light" || w.theme === "dark") && Array.isArray(w.clients) && Array.isArray(w.projects) && Array.isArray(w.quotes)
    && w.clients.every(c => c && [c.id,c.name,c.organisation,c.email,c.phone].every(text))
    && w.projects.every(p => p && [p.id,p.name,p.clientId,p.service,p.date,p.notes].every(text) && finiteNonNegative(p.value) && statuses.includes(p.status))
    && (w.tasks === undefined || (Array.isArray(w.tasks) && w.tasks.every(t => t && [t.id,t.title,t.projectId,t.dueDate,t.notes].every(text) && taskStatuses.includes(t.status))))
    && w.quotes.every(q => q && [q.id,q.number,q.clientId,q.project,q.description,q.date,q.terms].every(text) && finiteNonNegative(q.amount)
      && (q.clientLogo === undefined || (typeof q.clientLogo === "string" && q.clientLogo.length <= 120000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(q.clientLogo)))
      && (q.agreement === undefined || (text(q.agreement) && q.agreement.length <= 15000))
      && (q.offer === undefined || (q.offer && finiteNonNegative(q.offer.originalPrice) && text(q.offer.label) && q.offer.label.length <= 120 && text(q.offer.expires) && q.offer.expires.length <= 10))
      && (q.kind === undefined || q.kind === "quotation" || q.kind === "invoice") && (q.dueDate === undefined || text(q.dueDate))
      && (q.discount === undefined || finiteNonNegative(q.discount)) && (q.taxRate === undefined || (finiteNonNegative(q.taxRate) && q.taxRate <= 100))
      && (q.payments === undefined || (Array.isArray(q.payments) && (q.kind === "invoice" || q.payments.length === 0) && q.payments.every(p => p && text(p.id) && text(p.date) && text(p.note) && finiteNonNegative(p.amount) && Number.isSafeInteger(p.amount) && p.amount > 0) && q.payments.reduce((sum, p) => sum + p.amount, 0) <= q.amount))
      && (q.items === undefined || (Array.isArray(q.items) && q.items.every(i => i && text(i.id) && text(i.description) && finiteNonNegative(i.quantity) && finiteNonNegative(i.unitPrice)))));
}

/** Pipeline totals are project estimates, not revenue or collected payments. */
export function projectValueByStatus(projects: Project[]) {
  return statuses.map(status => {
    const matching = projects.filter(project => project.status === status);
    return { status, count: matching.length, value: matching.reduce((sum, project) => sum + project.value, 0) };
  });
}

/** Overview widgets summarize only saved workspace records, never projected revenue. */
export function workspacePulse(workspace: Pick<Workspace, "projects" | "quotes" | "tasks">) {
  const tasks = workspace.tasks ?? [];
  const invoices = workspace.quotes.filter(quote => quote.kind === "invoice");
  const invoiced = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const paid = invoices.reduce((sum, invoice) => sum + paymentSummary(invoice.amount, invoice.payments ?? []).paid, 0);
  return {
    tasks: { total: tasks.length, done: tasks.filter(task => task.status === "Done").length },
    stages: statuses.map(status => ({ status, count: workspace.projects.filter(project => project.status === status).length })),
    projects: workspace.projects.length,
    invoices: { count: invoices.length, invoiced, paid },
  };
}
