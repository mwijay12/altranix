import test from "node:test";
import assert from "node:assert/strict";
import { documentTotals, isWorkspace, normalizeDocument, sampleWorkspace, projectValueByStatus } from "../src/components/ui/admin-data.ts";

test("discount applies before tax and each line rounds to whole shillings", () => {
  const totals = documentTotals({ items: [{ id: "1", description: "Design", quantity: 2, unitPrice: 500000 }, { id: "2", description: "Support", quantity: 1.5, unitPrice: 100001 }], discount: 50000, taxRate: 18 });
  assert.deepEqual(totals, { subtotal: 1150002, discount: 50000, tax: 198000, total: 1298002 });
});

test("legacy quotation is preserved as one item", () => {
  const old = { id: "q1", number: "001", clientId: "c1", project: "Website", description: "Web design", amount: 500000, date: "2026-01-01", terms: "Terms" };
  const converted = normalizeDocument(old);
  assert.equal(converted.kind, "quotation");
  assert.equal(converted.items[0].description, "Web design");
  assert.equal(documentTotals(converted).total, 500000);
  assert.equal(old.description, "Web design");
});

test("backup validation rejects malformed records without mutating the workspace", () => {
  assert.equal(isWorkspace(sampleWorkspace), true);
  assert.equal(isWorkspace({ ...sampleWorkspace, quotes: [{ id: "bad" }] }), false);
  assert.equal(isWorkspace({ ...sampleWorkspace, projects: [{ ...sampleWorkspace.projects[0], value: -1 }] }), false);
  assert.equal(isWorkspace({ ...sampleWorkspace, clients: [{ ...sampleWorkspace.clients[0], email: null }] }), false);
  assert.equal(sampleWorkspace.quotes.length, 0);
});

test("old workspaces without tasks remain valid and malformed tasks are rejected", () => {
  const { tasks, ...oldWorkspace } = sampleWorkspace;
  assert.equal(isWorkspace(oldWorkspace), true);
  assert.equal(isWorkspace({ ...sampleWorkspace, tasks: [{ ...tasks[0], status: "Imaginary" }] }), false);
  assert.equal(isWorkspace({ ...sampleWorkspace, tasks: "bad" }), false);
  assert.equal(isWorkspace({ ...sampleWorkspace, tasks: [{ ...tasks[0], notes: null }] }), false);
});

test("payment summary tracks unpaid, partial and fully paid invoices", async () => {
  const { paymentSummary } = await import("../src/components/ui/admin-data.ts");
  const first = { id: "p1", amount: 400, date: "2026-12-01", note: "" };
  const second = { id: "p2", amount: 600, date: "2026-12-02", note: "" };
  assert.deepEqual(paymentSummary(1000, []), { paid: 0, balance: 1000, status: "Unpaid" });
  assert.deepEqual(paymentSummary(1000, [first]), { paid: 400, balance: 600, status: "Part paid" });
  assert.deepEqual(paymentSummary(1000, [first, second]), { paid: 1000, balance: 0, status: "Paid" });
});

test("backup rejects malformed, overpaid or quotation payment records", () => {
  const q = { id: "q", number: "001", clientId: "c1", project: "Website", description: "Web", amount: 100, date: "2026-01-01", terms: "", kind: "invoice", payments: [{ id: "p", amount: 50, date: "2026-01-02", note: "Cash" }] };
  assert.equal(isWorkspace({ ...sampleWorkspace, quotes: [q] }), true);
  assert.equal(isWorkspace({ ...sampleWorkspace, quotes: [{ ...q, payments: [{ ...q.payments[0], amount: 101 }] }] }), false);
  assert.equal(isWorkspace({ ...sampleWorkspace, quotes: [{ ...q, kind: "quotation" }] }), false);
  assert.equal(isWorkspace({ ...sampleWorkspace, quotes: [{ ...q, payments: [{ ...q.payments[0], amount: 1.5 }] }] }), false);
});

test("project value chart groups current project estimates by stage, including empty stages", () => {
  assert.deepEqual(projectValueByStatus(sampleWorkspace.projects), [
    { status: "Lead", count: 0, value: 0 },
    { status: "In progress", count: 2, value: 6200000 },
    { status: "In review", count: 1, value: 850000 },
    { status: "Completed", count: 1, value: 1200000 },
  ]);
  assert.ok(projectValueByStatus([]).every(item => item.count === 0 && item.value === 0));
});

test("workspace pulse uses real tasks, project stages and recorded invoice payments", async () => {
  const { workspacePulse } = await import("../src/components/ui/admin-data.ts");
  const q = { id: "q", number: "001", clientId: "c1", project: "Website", description: "Web", amount: 1000, date: "2026-01-01", terms: "" };
  const summary = workspacePulse({ ...sampleWorkspace, quotes: [{ ...q, kind: "invoice", payments: [{ id: "p", amount: 400, date: "2026-01-02", note: "" }] }, { ...q, id: "quote", kind: "quotation", amount: 9000 }] });
  assert.deepEqual(summary.tasks, { total: 3, done: 1 });
  assert.deepEqual(summary.stages.map(stage => stage.count), [0, 2, 1, 1]);
  assert.deepEqual(summary.invoices, { count: 1, invoiced: 1000, paid: 400 });
  assert.deepEqual(workspacePulse({ projects: [], quotes: [] }).invoices, { count: 0, invoiced: 0, paid: 0 });
  assert.deepEqual(workspacePulse({ projects: [], quotes: [] }).tasks, { total: 0, done: 0 });
});
