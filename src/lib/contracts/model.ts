import type { DocumentLanguage } from "../document-language.ts";
/** Immutable document content published for an identified client. */
export type ContractSnapshot = {
  number: string; kind: "quotation" | "invoice"; date: string; dueDate: string; project: string;
  clientName: string; clientOrganisation: string; clientEmail: string; clientLogo?: string; language?: DocumentLanguage;
  items: { description: string; quantity: number; unitPrice: number }[];
  discount: number; taxRate: number; terms: string; agreement: string; payments: { amount: number; date: string; note: string }[];
  offer?: { originalPrice: number; label: string; expires: string };
};
export type ContractSignature = { name: string; png: string; method: "draw" | "type" | "upload" | "saved"; signedAt: string; identity: string; consent: string; documentHash: string };
export type ContractRecord = { id: string; snapshot: ContractSnapshot; documentHash: string; createdAt: string; adminSignature?: ContractSignature; clientSignature?: ContractSignature };
export const SIGNATURE_CONSENT = "I have read this document and intend to sign this exact version electronically.";
export const SIGNATURE_CONSENT_SW = "Nimesoma hati hii na ninakusudia kusaini toleo hili hasa kwa njia ya kielektroniki.";
export const signatureConsent = (language?: DocumentLanguage) => language === "sw" ? SIGNATURE_CONSENT_SW : SIGNATURE_CONSENT;
const short = (x: unknown, max: number): x is string => typeof x === "string" && x.length <= max;
const nonneg = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= 1e12;
export function isPngData(x: unknown, max = 120000): x is string { return typeof x === "string" && x.length <= max && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(x); }
export function isContractSnapshot(value: unknown): value is ContractSnapshot {
  if (!value || typeof value !== "object") return false;
  const v = value as ContractSnapshot;
  const subtotal = Array.isArray(v.items) ? v.items.reduce((sum, item) => sum + (item && nonneg(item.quantity) && nonneg(item.unitPrice) ? Math.round(item.quantity * item.unitPrice) : 0), 0) : 0;
  return short(v.number, 100) && !!v.number.trim() && (v.kind === "quotation" || v.kind === "invoice") && short(v.date, 10) && /^\d{4}-\d{2}-\d{2}$/.test(v.date)
    && short(v.dueDate,10) && (!v.dueDate || /^\d{4}-\d{2}-\d{2}$/.test(v.dueDate)) && short(v.project, 200) && !!v.project.trim() && short(v.clientName, 160) && !!v.clientName.trim() && short(v.clientOrganisation, 200) && !!v.clientOrganisation.trim()
    && short(v.clientEmail, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.clientEmail) && v.clientEmail === v.clientEmail.trim().toLowerCase()
    && (v.language === undefined || v.language === "en" || v.language === "sw")
    && (v.clientLogo === undefined || isPngData(v.clientLogo)) && Array.isArray(v.items) && v.items.length > 0 && v.items.length <= 30
    && v.items.every(item => item && short(item.description, 160) && !!item.description.trim() && nonneg(item.quantity) && item.quantity > 0 && item.quantity <= 1e6 && nonneg(item.unitPrice))
    && Number.isSafeInteger(subtotal) && nonneg(v.discount) && v.discount <= subtotal && nonneg(v.taxRate) && v.taxRate <= 100
    && Array.isArray(v.payments) && v.payments.length <= 50 && (v.kind === "invoice" || v.payments.length === 0) && v.payments.every(p => p && Number.isSafeInteger(p.amount) && p.amount > 0 && short(p.date,10) && /^\d{4}-\d{2}-\d{2}$/.test(p.date) && short(p.note,100)) && v.payments.reduce((sum,p)=>sum+p.amount,0) <= subtotal - v.discount + Math.round((subtotal-v.discount)*v.taxRate/100)
    && short(v.terms, 15000) && !!v.terms.trim() && short(v.agreement, 15000) && !!v.agreement.trim()
    && (v.offer === undefined || (!!v.offer && nonneg(v.offer.originalPrice) && v.offer.originalPrice > subtotal - v.discount + Math.round((subtotal - v.discount) * v.taxRate / 100) && short(v.offer.label, 120) && !!v.offer.label.trim() && short(v.offer.expires, 10) && (!v.offer.expires || /^\d{4}-\d{2}-\d{2}$/.test(v.offer.expires))));
}
export function contractTotal(v: ContractSnapshot) { const subtotal = v.items.reduce((sum, item) => sum + Math.round(item.quantity * item.unitPrice), 0); return subtotal - v.discount + Math.round((subtotal - v.discount) * v.taxRate / 100); }

/** Strip unexpected fields so the signing view exposes the entire signed snapshot. */
export function canonicalContract(v: ContractSnapshot): ContractSnapshot {
  return { number:v.number, kind:v.kind, date:v.date, dueDate:v.dueDate, project:v.project,
    clientName:v.clientName, clientOrganisation:v.clientOrganisation, clientEmail:v.clientEmail,
    ...(v.clientLogo ? {clientLogo:v.clientLogo} : {}),
    ...(v.language ? {language:v.language} : {}),
    items:v.items.map(i=>({description:i.description, quantity:i.quantity, unitPrice:i.unitPrice})),
    discount:v.discount,taxRate:v.taxRate,terms:v.terms,agreement:v.agreement,
    payments:v.payments.map(p=>({amount:p.amount,date:p.date,note:p.note})),
    ...(v.offer ? {offer:{originalPrice:v.offer.originalPrice,label:v.offer.label,expires:v.offer.expires}} : {}) };
}
