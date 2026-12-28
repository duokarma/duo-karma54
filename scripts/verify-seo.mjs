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
  /creative studio/i,
  /marketing agency/i,
  /coworking/i,
  /digital solutions company/i,
  /Gandhinagar/i,
  /Dahod/i,
  /LocalBusiness/i,
  /PostalAddress/i,
];

for (const loc of locs) {
  const url = new URL(loc);
  const relPath =
    url.pathname === '/' ? 'index.html' : path.join(url.pathname.replace(/^\/+/, ''), 'index.html');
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
    ? bodyMatch[1]
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : '';
  const wordCount = bodyText ? bodyText.split(' ').length : 0;
  if (wordCount < 25) {
    errors.push(`Insufficient pre-rendered body words (${wordCount}) on ${loc}`);
  }

  const jsonLdScripts = [
    ...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  if (jsonLdScripts.length === 0) {
    errors.push(`No JSON-LD found on ${loc}`);
  }
  for (const s of jsonLdScripts) {
    try {
      const parsed = JSON.parse(s[1]);
      if (parsed['@graph'] && !Array.isArray(parsed['@graph'])) {
        errors.push(`Invalid JSON-LD @graph on ${loc}`);
      }
    } catch (e) {
      errors.push(`Invalid JSON-LD on ${loc}: ${e.message}`);
    }
  }

  for (const pat of OUTDATED_PATTERNS) {
    if (pat.test(html)) {
      errors.push(`Disallowed positioning/location pattern (${pat}) found in ${relPath}`);
    }
  }
}

// Verify private pages are noindex and excluded from sitemap
for (const privateFile of [path.join('admin', 'applications', 'index.html')]) {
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

// Verify Organization, Official Positioning & Co-Founders on homepage
const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
if (
  !homeHtml.includes('https://duokarma.in/founders/moiz-dheela#person') ||
  !homeHtml.includes('https://duokarma.in/founders/hatim-suttar#person')
) {
  errors.push('Homepage Organization JSON-LD missing unified Co-Founder Person @ids');
}
if (
  !homeHtml.includes(
    'DuoKarma is an independent technology and software company that builds custom software, web platforms, mobile applications, business management systems and intelligent automation solutions.'
  )
) {
  errors.push('Homepage missing official DuoKarma positioning statement');
}
if (!homeHtml.includes('DuoKarma Business Hub is an internal business management platform')) {
  errors.push('Homepage pre-render missing factual DuoKarma Business Hub clarification');
}

// Verify crawlable Founder pages and verified external links
const hatimHtml = fs.readFileSync(path.join(distDir, 'founders', 'hatim-suttar', 'index.html'), 'utf8');
if (
  !hatimHtml.includes('Hatim Suttar') ||
  !hatimHtml.includes('Co-Founder') ||
  !hatimHtml.includes('https://contra.com/hatim_suttar_i35iuwhz')
) {
  errors.push('Hatim Suttar founder page missing required crawlable details or Contra link');
}
const moizHtml = fs.readFileSync(path.join(distDir, 'founders', 'moiz-dheela', 'index.html'), 'utf8');
if (
  !moizHtml.includes('Moiz Dheela') ||
  !moizHtml.includes('Co-Founder') ||
  !moizHtml.includes('https://www.linkedin.com/in/moiz-dheela-7829bb31b/')
) {
  errors.push('Moiz Dheela founder page missing required crawlable details or LinkedIn link');
}
const foundersHtml = fs.readFileSync(path.join(distDir, 'founders', 'index.html'), 'utf8');
if (!foundersHtml.includes('Hatim Suttar') || !foundersHtml.includes('Moiz Dheela')) {
  errors.push('Founders index page missing both co-founders');
}

// Verify robots.txt
const robotsPath = path.join(distDir, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  errors.push('Missing dist/robots.txt');
} else {
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  if (!robotsTxt.includes('Sitemap: https://duokarma.in/sitemap.xml')) {
    errors.push('robots.txt missing Sitemap directive');
  }
}

if (errors.length > 0) {
  console.error(`SEO verification failed with ${errors.length} error(s):`);
  for (const err of errors) console.error(` - ${err}`);
  process.exit(1);
}

console.log(
  `SEO verification passed: ${locs.length} canonical URLs, unique titles/canonicals, 1 H1 each, valid JSON-LD, 0 disallowed terms or unverified locations.`
);
