import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const OUT = 'out';
const NOT_FOUND = new Set(['404/index.html', '_not-found/index.html']);

function findIndexPages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return findIndexPages(full);
    return name === 'index.html' ? [full] : [];
  });
}

function hasAttr(tag, name, value) {
  return new RegExp(`${name}\\s*=\\s*["']${value}["']`, 'i').test(tag);
}

function check(file, html) {
  const problems = [];
  const rel = path.relative(OUT, file).split(path.sep).join('/');
  const isVi = rel === 'vi/index.html' || rel.startsWith('vi/');
  const lang = /<html[^>]*\blang="([^"]*)"/i.exec(html)?.[1];
  if (lang !== (isVi ? 'vi' : 'en')) problems.push(`lang is "${lang}", expected "${isVi ? 'vi' : 'en'}"`);
  if (NOT_FOUND.has(rel)) return problems.map((p) => `${rel}: ${p}`);
  const links = html.match(/<link\b[^>]*>/gi) ?? [];
  if (!links.some((l) => hasAttr(l, 'rel', 'canonical') && /href\s*=/i.test(l))) problems.push('missing canonical link');
  for (const code of ['en', 'vi', 'x-default']) {
    if (!links.some((l) => hasAttr(l, 'rel', 'alternate') && hasAttr(l, 'hreflang', code))) problems.push(`missing hreflang ${code}`);
  }
  return problems.map((p) => `${rel}: ${p}`);
}

const files = findIndexPages(OUT);
if (files.length === 0) {
  console.error('check:pages found no out/**/index.html; run the build first');
  process.exit(1);
}
const problems = files.flatMap((f) => check(f, readFileSync(f, 'utf8')));
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`check:pages ok (${files.length} pages)`);
