import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const REQUIRED_FILES = [
  'index.html',
  'about/index.html',
  'projects/index.html',
  'services/index.html',
  'contact/index.html',
  'team/index.html',
  'anniversary/index.html',
  'admin/index.html',
  'admin/config.yml',
  'sitemap-index.xml',
];

export const EXCLUDED_SCAN_FILES = new Set([
  'admin/index.html',
  'certifications/index.html',
]);

function isExistingFile(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isWithinDirectory(rootDir, candidatePath) {
  const relative = path.relative(rootDir, candidatePath);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

export function resolveInternalTarget(rawPath, distDir = path.resolve('dist')) {
  const rootDir = path.resolve(distDir);
  const rawClean = rawPath.split('#')[0].split('?')[0].trim();

  if (!rawClean || rawClean === '/') {
    return isExistingFile(path.join(rootDir, 'index.html'));
  }

  let decoded;
  try {
    decoded = decodeURIComponent(rawClean);
  } catch {
    return false;
  }

  const normalized = decoded.startsWith('/') ? decoded.slice(1) : decoded;
  const trimmed = normalized.replace(/\/+$/, '');
  if (!trimmed) {
    return isExistingFile(path.join(rootDir, 'index.html'));
  }

  const directPath = path.resolve(rootDir, normalized);
  if (!isWithinDirectory(rootDir, directPath)) {
    return false;
  }

  try {
    const stat = fs.statSync(directPath);
    if (stat.isFile()) {
      return true;
    }
    if (stat.isDirectory()) {
      return isExistingFile(path.join(directPath, 'index.html'));
    }
  } catch {
    // Fall through to clean-URL .html check
  }

  if (!normalized.endsWith('/')) {
    const htmlPath = path.resolve(rootDir, `${trimmed}.html`);
    if (isWithinDirectory(rootDir, htmlPath) && isExistingFile(htmlPath)) {
      return true;
    }
  }

  return false;
}

export function scanHtml(dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...scanHtml(full));
    } else if (entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

export function verifyDist({
  distDir = path.resolve('dist'),
  requiredFiles = REQUIRED_FILES,
  excludedScanFiles = EXCLUDED_SCAN_FILES,
} = {}) {
  const rootDir = path.resolve(distDir);
  const errors = [];
  const verifiedPages = [];
  const artifactResults = [];
  let checkedLinksCount = 0;

  // 1. Verify required build artifacts exist as non-empty files
  for (const relPath of requiredFiles) {
    const fullPath = path.resolve(rootDir, relPath);
    if (!isWithinDirectory(rootDir, fullPath) || !isExistingFile(fullPath)) {
      errors.push(`Missing required artifact: dist/${relPath}`);
      artifactResults.push({ relPath: `dist/${relPath}`, ok: false, reason: 'missing' });
    } else {
      const size = fs.statSync(fullPath).size;
      if (size === 0) {
        errors.push(`Required artifact is empty (0 bytes): dist/${relPath}`);
        artifactResults.push({ relPath: `dist/${relPath}`, ok: false, reason: '0 bytes' });
      } else {
        artifactResults.push({ relPath: `dist/${relPath}`, ok: true, size });
      }
    }
  }

  // 2. Scan all HTML files in dist
  const allHtmlFiles = fs.existsSync(rootDir) ? scanHtml(rootDir) : [];

  for (const htmlFile of allHtmlFiles) {
    const relPath = path.relative(rootDir, htmlFile).replace(/\\/g, '/');

    if (excludedScanFiles.has(relPath)) {
      continue;
    }

    const content = fs.readFileSync(htmlFile, 'utf8');

    // Verify non-empty <title>
    const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';
    if (!title) {
      errors.push(`Page missing or empty <title>: ${relPath}`);
    }

    // Verify non-empty <meta name="description">
    const descMatch =
      content.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
      content.match(/<meta[^>]*content=["']([^"']*)["'][^>]+name=["']description["']/i);
    const description = descMatch ? descMatch[1].trim() : '';
    if (!description) {
      errors.push(`Page missing or empty description meta tag: ${relPath}`);
    }

    // Extract all root-relative href and src
    const linkRegex = /(?:href|src)=["'](\/[^"']*)["']/gi;
    let match;
    while ((match = linkRegex.exec(content)) !== null) {
      const rawLink = match[1];

      // Ignore protocol-relative URLs and /api/ endpoints
      if (rawLink.startsWith('//') || rawLink.startsWith('/api/')) {
        continue;
      }

      checkedLinksCount++;
      if (!resolveInternalTarget(rawLink, rootDir)) {
        errors.push(`Broken internal link in ${relPath}: ${rawLink}`);
      }
    }

    // Extract srcset URLs
    const srcsetRegex = /srcset=["']([^"']+)["']/gi;
    let srcSetMatch;
    while ((srcSetMatch = srcsetRegex.exec(content)) !== null) {
      const candidates = srcSetMatch[1].split(',');
      for (const cand of candidates) {
        const urlMatch = cand.trim().split(/\s+/)[0];
        if (urlMatch && urlMatch.startsWith('/') && !urlMatch.startsWith('//')) {
          checkedLinksCount++;
          if (!resolveInternalTarget(urlMatch, rootDir)) {
            errors.push(`Broken srcset asset in ${relPath}: ${urlMatch}`);
          }
        }
      }
    }

    verifiedPages.push({
      file: relPath,
      title: title.length > 40 ? `${title.slice(0, 37)}...` : title,
      hasDesc: Boolean(description),
    });
  }

  return { errors, verifiedPages, artifactResults, checkedLinksCount };
}

function runCli() {
  console.log('🔍 Starting Prime Homes Post-Build Verification...\n');
  const { errors, verifiedPages, artifactResults, checkedLinksCount } = verifyDist();

  console.log('Checking required build artifacts:');
  for (const artifact of artifactResults) {
    if (artifact.ok) {
      console.log(`  ✅ ${artifact.relPath} (${artifact.size.toLocaleString()} bytes)`);
    } else {
      console.log(`  ❌ ${artifact.relPath} (${artifact.reason})`);
    }
  }
  console.log('');
  console.log('Scanning HTML pages for SEO metadata & internal links...');
  console.log('Verified Pages Summary:');
  console.table(verifiedPages);
  console.log(`\nChecked ${checkedLinksCount} internal links and assets across ${verifiedPages.length} HTML pages.`);

  if (errors.length > 0) {
    console.error('\n❌ Build verification FAILED with the following errors:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('\n✅ All post-build verification checks PASSED successfully!');
  process.exit(0);
}

const isMainModule =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  runCli();
}
