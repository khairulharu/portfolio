#!/usr/bin/env node
// Page checks for khairul.cv: links, local references, image attributes,
// asset budgets, and claims that must no longer appear.
// Run: node scripts/check-page.mjs

import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');

const SKIP_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const FORBIDDEN = [
  'Backend developer in Go',
  'Hiring for a backend Go role',
  'poscafeblessgym.vercel.app',
  'portfolio-psi-smoky-19.vercel.app',
];
const BUDGETS = { 'assets/kosthub.webp': 120 * 1024, 'assets/poscaffe.webp': 120 * 1024, 'assets/sos-alert.webp': 100 * 1024 };

const failures = [];
const pass = (name) => console.log(`PASS ${name}`);
const fail = (name, detail) => { failures.push(`${name}: ${detail}`); console.log(`FAIL ${name}: ${detail}`); };

const attr = (el, name) => {
  const m = el.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'));
  return m ? m[1] : null;
};

// 1. External links answer 200
const external = [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
const uniqueExternal = [...new Set(external)].filter((u) => !SKIP_HOSTS.some((h) => u.includes(h)));

let linkFailures = 0;
await Promise.all(uniqueExternal.map(async (url) => {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'Mozilla/5.0 check-page' } });
    if (res.status !== 200) { linkFailures++; fail('links', `${url} → ${res.status}`); }
  } catch (e) {
    linkFailures++;
    fail('links', `${url} → ${e.message}`);
  }
}));
if (!linkFailures) pass(`links (${uniqueExternal.length} external)`);

// 2. Local references exist
const local = [
  ...html.matchAll(/(?:href|src)="((?!https?:|mailto:|tel:|#)[^"]+)"/g),
].map((m) => m[1]).filter((p) => !p.startsWith('//'));
const missing = [...new Set(local)].filter((p) => !existsSync(join(root, p)));
if (missing.length) fail('local-refs', missing.join(', '));
else pass(`local-refs (${new Set(local).size})`);

// 3. Every image has alt, width, height, loading
const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
const badImgs = imgs.filter((el) => !attr(el, 'alt') || !attr(el, 'width') || !attr(el, 'height') || !attr(el, 'loading'));
if (!imgs.length) fail('img-attrs', 'no <img> found');
else if (badImgs.length) fail('img-attrs', badImgs.map((el) => el.slice(0, 60)).join(' | '));
else pass(`img-attrs (${imgs.length})`);

// 4. Asset budgets
let over = 0;
for (const [file, budget] of Object.entries(BUDGETS)) {
  const path = join(root, file);
  if (!existsSync(path)) { fail('budget', `${file} missing`); over++; continue; }
  const kb = statSync(path).size / 1024;
  if (statSync(path).size > budget) { fail('budget', `${file} ${kb.toFixed(0)} KB > ${(budget / 1024).toFixed(0)} KB`); over++; }
}
if (!over) pass(`budget (${Object.keys(BUDGETS).length} assets)`);

// 5. Removed claims stay removed
const found = FORBIDDEN.filter((s) => html.includes(s));
if (found.length) fail('claims', `still present: ${found.join(' | ')}`);
else pass('claims');

console.log(failures.length ? `\n${failures.length} failure(s)` : '\nall checks passed');
process.exit(failures.length ? 1 : 0);
