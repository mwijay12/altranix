import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createSignedSession, verifySessionDetails} from '../src/lib/server/admin-session.ts';

test('Google session binds uid and email, expires and rejects old versions',()=>{
  const now=1900000000000, key='a-test-only-key';
  const token=createSignedSession(key,now,now+40000,{via:'firebase',uid:'admin-a',email:'admin@example.test'});
  assert.deepEqual(verifySessionDetails(token,key,now)?.principal,{via:'firebase',uid:'admin-a',email:'admin@example.test'});
  assert.equal(verifySessionDetails(token,key,now+40000),null);
  assert.equal(verifySessionDetails(token+'x',key,now),null);
  assert.throws(()=>createSignedSession(key,now,now+1,{via:'firebase',uid:'a',email:'UPPER@example.test'}));
  assert.throws(()=>createSignedSession(key,now,now+600001));
});

test('sensitive pages and browser API clients use the account-aware guard',async()=>{
  const read=p=>readFile(p,'utf8');
  const [auth,login,guard,server,fetcher,...pages]=await Promise.all([
    read('src/lib/server/admin-auth.ts'),read('src/app/api/admin/auth/route.ts'),read('src/components/AdminGuard.tsx'),read('src/lib/server/firebase-admin.ts'),read('src/lib/admin-fetch.ts'),
    ...['workspace','media','email-preview'].map(p=>read(`src/app/admin/${p}/page.tsx`))]);
  for(const p of pages){assert.match(p,/isAdminPageAuthenticated/);assert.match(p,/<AdminGuard>/);}
  assert.match(auth,/session\.uid!==verified\.uid/);assert.match(auth,/session\.email!==verified\.email/);
  assert.match(auth,/site === "cross-site"/);assert.match(login,/await clearAdminSessionCookie\(\)/);
  assert.match(guard,/onIdTokenChanged/);assert.match(fetcher,/authStateReady/);assert.match(server,/verifyIdToken\(idToken, true\)/);
  assert.doesNotMatch(server,/DEFAULT_ALLOWED_EMAILS/);
});

test('only the three owner-approved verified Google identities are accepted', async()=>{
  const {APPROVED_ADMIN_EMAILS,isApprovedAdminGoogleToken}=await import('../src/lib/server/admin-policy.ts');
  assert.equal(APPROVED_ADMIN_EMAILS.length,3);
  for(const email of APPROVED_ADMIN_EMAILS)assert.equal(isApprovedAdminGoogleToken({email,email_verified:true,firebase:{sign_in_provider:'google.com'}}),true);
  for(const token of [
    {email:'mwijaydavie@gmail.com',email_verified:true,firebase:{sign_in_provider:'google.com'}},
    {email:'stranger@example.com',email_verified:true,firebase:{sign_in_provider:'google.com'}},
    {email:APPROVED_ADMIN_EMAILS[0],email_verified:true,firebase:{sign_in_provider:'password'}},
    {email:APPROVED_ADMIN_EMAILS[0],email_verified:false,firebase:{sign_in_provider:'google.com'}}
  ])assert.equal(isApprovedAdminGoogleToken(token),false);
});
