import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
test('workspace polish keeps reduced motion and capped shared indicators', () => {
 const dash = read('src/components/ui/corbel-sales-dashboard.tsx'), tasks = read('src/components/ui/admin-tasks.tsx'), css = read('src/components/ui/admin.module.css');
 for (const id of ['admin-nav-pill','admin-project-filter']) assert.ok(dash.includes(id));
 assert.ok(tasks.includes('admin-task-filter'));
 assert.match(dash, /Math\.min\(i \* 0\.04, STAGGER\.cap\)/);
 assert.match(css, /\.dialog\[open\]::backdrop/);
 assert.match(css, /\.taskChecked\{background:#c93a18;border-color:#c93a18/);
 assert.match(dash, /reduced \? \{duration:0\}/);
});
test('document mobile preview cannot suppress validation or print output', () => {
 const doc = read('src/components/ui/admin-documents.tsx'), css = read('src/components/ui/admin.module.css');
 assert.match(doc, /if \(!valid\(\)\) \{ setMobileTab\("edit"\); return; \}/);
 assert.match(doc, /await Promise\.all\(Array\.from\(images/);
 assert.match(doc, /currentPreviewRevision\.current !== previewRevision/);
 assert.match(doc, /if \(logoBusy \|\| dirty \|\| !saved/);
 assert.match(doc, /onClick=\{createInvoice\} disabled=\{logoBusy\}/);
 assert.match(doc, /window\.print\(\)/);
 assert.match(doc, /layoutId="doc-mobile-tab"/);
 assert.match(css, /@media print\{\.previewWrap\{display:block!important\}\.docTabs\{display:none!important\}/);
});
test('email frame remains sandboxed and the portal retains its demo guard', () => {
 const stage = read('src/app/admin/email-preview/EmailPreviewStage.tsx'), portal = read('src/app/portal/page.tsx'), portalClient = read('src/components/ui/portal-client.tsx');
 assert.match(stage, /sandbox="" srcDoc=\{html\}/);
 assert.match(stage, /layoutId="email-preview-mode"/);
 assert.match(portal, /DISABLE_ADMIN_DEMO === "true"/);
 assert.match(portalClient, /styles\.activeStage/);
});
