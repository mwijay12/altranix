import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
test('app preview is a labelled frontend demo with navigable preset answers', () => {
 const page = read('src/app/app-preview/page.tsx');
 const preview = read('src/app/app-preview/preview.tsx');
 const flutter = read('flutter_app/lib/assistant_demo.dart');
 assert.match(page, /index: false, follow: false/);
 assert.match(preview, /not an installed app/);
 assert.match(preview, /not an AI yet/);
 assert.match(preview, /page:"Services"/);
 assert.match(preview, /page:"Contact"/);
 assert.match(flutter, /AltrawareApi\.askPublicAi/);
 assert.match(flutter, /Messages are sent to an AI provider/);
 assert.match(flutter, /widget\.onNavigate\(3\)/);
});
