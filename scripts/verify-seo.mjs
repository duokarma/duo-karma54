import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const sitemapPath = path.join(distDir, 'sitemap.xml');

if (!fs.existsSync(sitemapPath)) {
  console.error('ERROR: dist/sitemap.xml not found. Run `npm run build` first.');
  process.exit(1);
}

const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

if (locs.length === 0) {
  console.error('ERROR: No <loc> entries found in dist/sitemap.xml');
  process.exit(1);
}

const seenTitles = new Map();
const seenCanonicals = new Set();
const errors = [];

const OUTDATED_PATTERNS = [
  /Software Engineering &(?:amp;)? AI Agency/i,
  /digital agency/i,
  /digital solutions company/i,
];

for (const loc of locs) {
  const url = new URL(loc);
  const relPath = url.pathname === '/' ? 'index.html' : path.join(url.pathname.replace(/^\/+/, ''), 'index.html');
  const htmlPath = path.join(distDir, relPath);

  if (!fs.existsSync(htmlPath)) {
    errors.push(`Missing pre-rendered file for sitemap URL ${loc}: ${htmlPath}`);
    continue;
  }

  const html = fs.readFileSync(htmlPath, 'utf8');

  const titleMatch = html.match(/<title>(.*?)<\/title>/);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) {
    errors.push(`Missing <title> on ${loc}`);
  } else if (seenTitles.has(title)) {
    errors.push(`Duplicate <title> "${title}" on ${loc} and ${seenTitles.get(title)}`);
  } else {
    seenTitles.set(title, loc);
  }

  const canonMatch = html.match(/<link rel="canonical" href="([^"]*)"/);
  const canonical = canonMatch ? canonMatch[1] : '';
  if (canonical !== loc) {
    errors.push(`Canonical mismatch on ${loc}: found "${canonical}"`);
  }
  if (seenCanonicals.has(canonical)) {
    errors.push(`Duplicate canonical "${canonical}"`);
  }
  seenCanonicals.add(canonical);

  const robotsMatch = html.match(/<meta name="robots" content="([^"]*)"/);
  if (!robotsMatch || !robotsMatch[1].includes('index')) {
    errors.push(`Expected indexable robots meta on ${loc}`);
  }

  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) {
    errors.push(`Expected exactly 1 <h1> in ${relPath}, found ${h1Count}`);
  }

  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyText = bodyMatch
    ? bodyMatch[1].replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
  const wordCount = bodyText ? bodyText.split(' ').length : 0;
  if (wordCount < 25) {
    errors.push(`Insufficient pre-rendered body words (${wordCount}) on ${loc}`);
  }

  const jsonLdScripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonLdScripts.length === 0) {
    errors.push(`No JSON-LD found on ${loc}`);
  }
  for (const s of jsonLdScripts) {
    try {
      JSON.parse(s[1]);
    } catch (e) {
      errors.push(`Invalid JSON-LD on ${loc}: ${e.message}`);
    }
  }

  for (const pat of OUTDATED_PATTERNS) {
    if (pat.test(html)) {
      errors.push(`Outdated positioning (${pat}) found in ${relPath}`);
    }
  }
}

// Verify private/404 pages are noindex and excluded from sitemap
for (const privateFile of ['404.html', path.join('admin', 'applications', 'index.html')]) {
  const full = path.join(distDir, privateFile);
  if (!fs.existsSync(full)) {
    errors.push(`Missing ${privateFile} in dist/`);
    continue;
  }
  const html = fs.readFileSync(full, 'utf8');
  if (!html.includes('noindex')) {
    errors.push(`Expected noindex on ${privateFile}`);
  }
}

// Verify Organization + Co-Founders on homepage
const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
if (!homeHtml.includes('https://duokarma.in/founders/moiz-dheela#person') || !homeHtml.includes('https://duokarma.in/founders/hatim-suttar#person')) {
  errors.push('Homepage Organization JSON-LD missing unified Co-Founder Person @ids');
}

if (errors.length > 0) {
  console.error(`SEO verification failed with ${errors.length} error(s):`);
  for (const err of errors) console.error(` - ${err}`);
  process.exit(1);
}

console.log(`SEO verification passed: ${locs.length} canonical URLs, unique titles/canonicals, 1 H1 each, valid JSON-LD, 0 outdated positioning matches.`);
