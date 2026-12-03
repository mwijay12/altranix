import test from 'node:test';
import assert from 'node:assert/strict';
import { projectReceivedEmail } from '../src/lib/email/project-received.ts';

test('acknowledgement is personalised in HTML and plain text', () => {
  const result = projectReceivedEmail(' Amina ');
  assert.match(result.subject, /received/i);
  assert.match(result.text, /Hi Amina,/);
  assert.match(result.html, /Hi Amina,/);
  assert.match(result.text, /reach|back to you/i);
});
test('HTML input is escaped and subject cannot be injected', () => {
  const result = projectReceivedEmail('<img src=x onerror="alert(1)">\r\nBcc: test');
  assert.ok(!result.html.includes('<img src=x'));
  assert.match(result.html, /&lt;img/);
  assert.ok(!/[\r\n]/.test(result.subject));
  assert.match(result.text, /Bcc: test/);
});
test('blank name has a friendly fallback', () => {
  assert.match(projectReceivedEmail('  ').text, /Hi there,/);
});

test('the preview uses the local logo and outgoing email uses an absolute HTTPS logo', () => {
  const preview = projectReceivedEmail('Amina', { preview: true });
  assert.match(preview.html, /<img src="\/altraware-logo\.png" alt="Altraware logo"/);
  const email = projectReceivedEmail('Amina');
  assert.match(email.html, /<img src="https:\/\/[^"\s]+\/altraware-logo\.png" alt="Altraware logo"/);
  assert.match(email.text, /Altraware team/);
});
