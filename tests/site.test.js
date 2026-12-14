import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('the static entry page blocks connections and form submissions', () => {
  const html = read('index.html');
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1];
  assert.ok(policy);
  const directives = policy.split(';').map(part => part.trim());
  for (const rule of ["default-src 'self'", "connect-src 'none'", "form-action 'none'"]) {
    assert.ok(directives.includes(rule), rule);
  }
});

test('local modules, styles and assets resolve without a CDN', () => {
  const visited = new Set();
  function visit(path, base = root) {
    const file = new URL(path, base);
    assert.ok(file.href.startsWith(root.href), path);
    if (visited.has(file.href)) return;
    visited.add(file.href);
    const data = readFileSync(file);
    assert.ok(data.length, path);
    if (!/\.(js|css|html)$/.test(file.pathname)) return;
    if (file.pathname.endsWith('/vendor/three.js')) return;
    const pattern = file.pathname.endsWith('.js')
      ? /(?:\bfrom\s+|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g
      : file.pathname.endsWith('.css')
        ? /url\(\s*['"]?([^)'"]+)/g
        : /(?:href|src)="([^"#]+)"/g;
    for (const [, next] of data.toString().matchAll(pattern)) visit(next, file);
  }
  visit('index.html');
  for (const path of ['salon.webp', 'night.webp', 'space.js', 'vendor/three.js', 'type/Pinyon.woff2']) {
    assert.ok(visited.has(new URL(path, root).href), path);
  }
});
