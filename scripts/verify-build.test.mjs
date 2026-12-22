import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { resolveInternalTarget, verifyDist } from './verify-build.mjs';

const tempDirs = [];

function createTempDist(files = {}, dirs = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'primehomes-verify-'));
  tempDirs.push(dir);
  for (const relDir of dirs) {
    fs.mkdirSync(path.join(dir, relDir), { recursive: true });
  }
  for (const [relPath, content] of Object.entries(files)) {
    const full = path.join(dir, relPath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('resolveInternalTarget', () => {
  it('resolves root, files, clean .html URLs, and directories containing index.html', () => {
    const dist = createTempDist({
      'index.html': '<h1>Home</h1>',
      'about/index.html': '<h1>About</h1>',
      '404.html': '<h1>404</h1>',
      '_astro/hero.abc123.webp': 'fake-webp',
      'images/logo.svg': '<svg></svg>',
      'styles/site.css': 'body{}',
      'docs/my file.txt': 'ok',
    });

    assert.equal(resolveInternalTarget('/', dist), true);
    assert.equal(resolveInternalTarget('/about', dist), true);
    assert.equal(resolveInternalTarget('/about/', dist), true);
    assert.equal(resolveInternalTarget('/about?ref=nav#story', dist), true);
    assert.equal(resolveInternalTarget('/404', dist), true);
    assert.equal(resolveInternalTarget('/_astro/hero.abc123.webp?v=1', dist), true);
    assert.equal(resolveInternalTarget('/images/logo.svg', dist), true);
    assert.equal(resolveInternalTarget('/styles/site.css', dist), true);
    assert.equal(resolveInternalTarget('/docs/my%20file.txt', dist), true);
  });

  it('rejects directories without index.html, missing files, traversal, and malformed URIs', () => {
    const dist = createTempDist(
      {
        'index.html': '<h1>Home</h1>',
        'assets/nested/file.js': 'export {};',
      },
      ['empty-route', 'no-index-dir']
    );

    assert.equal(resolveInternalTarget('/empty-route', dist), false);
    assert.equal(resolveInternalTarget('/empty-route/', dist), false);
    assert.equal(resolveInternalTarget('/no-index-dir', dist), false);
    assert.equal(resolveInternalTarget('/assets/nested', dist), false);
    assert.equal(resolveInternalTarget('/missing-page', dist), false);
    assert.equal(resolveInternalTarget('/../package.json', dist), false);
    assert.equal(resolveInternalTarget('/%E0%A4%A', dist), false);
  });
});

describe('verifyDist', () => {
  it('passes for a valid minimal dist fixture', () => {
    const html = (title, body = '') =>
      `<!doctype html><html><head><title>${title}</title><meta name="description" content="Desc"></head><body>${body}</body></html>`;

    const dist = createTempDist({
      'index.html': html('Home', '<a href="/about">About</a><img src="/_astro/a.webp" srcset="/_astro/a.webp 400w">'),
      'about/index.html': html('About', '<a href="/?from=about#top">Home</a>'),
      '_astro/a.webp': 'binary',
      'admin/config.yml': 'backend: {}',
      'admin/index.html': '<html></html>',
    });

    const result = verifyDist({
      distDir: dist,
      requiredFiles: ['index.html', 'about/index.html', 'admin/config.yml'],
    });

    assert.deepEqual(result.errors, []);
    assert.equal(result.verifiedPages.length, 2);
    assert.equal(result.checkedLinksCount, 4);
  });

  it('fails on empty-directory link, missing meta description, and 0-byte required file', () => {
    const dist = createTempDist(
      {
        'index.html':
          '<html><head><title>Home</title></head><body><a href="/ghost-dir">Ghost</a><img src="/x.webp" srcset="/missing.webp 400w"></body></html>',
        'admin/config.yml': '',
      },
      ['ghost-dir']
    );

    const result = verifyDist({
      distDir: dist,
      requiredFiles: ['index.html', 'admin/config.yml'],
    });

    assert.ok(result.errors.some((e) => e.includes('0 bytes')));
    assert.ok(result.errors.some((e) => e.includes('description meta tag')));
    assert.ok(result.errors.some((e) => e.includes('Broken internal link') && e.includes('/ghost-dir')));
    assert.ok(result.errors.some((e) => e.includes('Broken srcset asset') && e.includes('/missing.webp')));
  });
});
