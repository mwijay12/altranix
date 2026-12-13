import crypto from "node:crypto";
import type { Firestore } from "firebase-admin/firestore";
import { decryptWorkspace, encryptWorkspace } from "./workspace-crypto.ts";
import { isContractSnapshot, signatureConsent, type ContractRecord, type ContractSnapshot, type ContractSignature } from "../contracts/model.ts";

export class ContractConflict extends Error {}
export function contractHash(snapshot: ContractSnapshot) { return crypto.createHash("sha256").update(JSON.stringify(snapshot)).digest("hex"); }
function emailIndex(email: string, key: Buffer) { const k=crypto.hkdfSync("sha256",key,Buffer.alloc(0),Buffer.from("altraware-contract-email-v1"),32); return crypto.createHmac("sha256",Buffer.from(k)).update(email).digest("hex"); }
function decode(data: FirebaseFirestore.DocumentData | undefined, key: Buffer): ContractRecord {
  if (!data?.encrypted) throw new Error("Invalid document.");
  const record = JSON.parse(decryptWorkspace(data.encrypted,key)) as ContractRecord;
  if (!record || !isContractSnapshot(record.snapshot) || record.documentHash !== contractHash(record.snapshot)) throw new Error("Invalid document.");
  return record;
}
export async function createContract(db: Firestore, key: Buffer, snapshot: ContractSnapshot) {
  if (!isContractSnapshot(snapshot)) throw new Error("Invalid document.");
  const ref = db.collection("client_contracts").doc();
  const record: ContractRecord = {id:ref.id, snapshot, documentHash:contractHash(snapshot), createdAt:new Date().toISOString()};
  await ref.create({emailIndex:emailIndex(snapshot.clientEmail,key),encrypted:encryptWorkspace(JSON.stringify(record),key),createdAt:record.createdAt});
  return record;
}
export async function listContracts(db: Firestore, key: Buffer, email?: string) {
  const collection=db.collection("client_contracts");
  const query=email ? collection.where("emailIndex","==",emailIndex(email,key)) : collection;
  const result=await query.limit(100).get();
  return result.docs.map(doc=>decode(doc.data(),key)).filter(record=>!email || record.snapshot.clientEmail===email);
}
export async function signContract(db: Firestore, key: Buffer, id: string, actor: "admin" | "client", identity: string, input: { name:string; png:string; method:ContractSignature["method"]; documentHash:string }) {
  const ref=db.collection("client_contracts").doc(id);
  return db.runTransaction(async tx=>{
    const snapshot=await tx.get(ref);
    if (!snapshot.exists) throw new Error("Document not found.");
    const record=decode(snapshot.data(),key);
    if (actor === "client" && record.snapshot.clientEmail !== identity) throw new Error("Document not found.");
    if (record.documentHash !== input.documentHash) throw new ContractConflict("This document changed. Review it again.");
    const field=actor === "admin" ? "adminSignature" : "clientSignature";
    if (record[field]) throw new ContractConflict("This version is already signed by this party. Create a new version for changes.");
    record[field]={name:input.name,png:input.png,method:input.method,signedAt:new Date().toISOString(),identity,consent:signatureConsent(record.snapshot.language),documentHash:record.documentHash};
    tx.update(ref,{encrypted:encryptWorkspace(JSON.stringify(record),key)});
    return record;
  });
}
