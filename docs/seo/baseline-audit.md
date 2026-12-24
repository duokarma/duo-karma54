# DuoKarma SEO, AEO & GEO Baseline Audit (Phase 0)

**Date:** 2026-12-24  
**Scope:** Reconciled `origin/main` (`d8fe20f`) on branch `seo/aeo-geo-program` and live production site (`https://duokarma.in`).  
**Evidence labels:** Every finding is tagged **Verified** (with file/line, URL, HTTP status, or command output), **Inferred**, or **Unknown**.

---

## 1. Architecture & Build Pipeline (Verified)

- **Stack:** React 19.2.7 + TypeScript ~6.0.2 + Vite 8.1.0 + Tailwind CSS v4 + `react-router-dom` v7.18.0 (`package.json`, `vite.config.ts`).
- **Routing:** Client-side `BrowserRouter` in `src/App.tsx` with routes: `/`, `/about`, `/services`, `/contact`, `/work`, `/projects` (redirects to `/work`), `/work/:slug`, `/insights`, `/insights/:slug`, `/founders`, `/founders/:slug`, `/admin/applications`, `/privacy-policy`, `/cookie-policy`, `/demo/dubai-real-estate`, `/demo/al-sayab` (redirects to `/demo/dubai-real-estate`), and `*` (`NotFoundPage`).
- **Hosting & Headers:** Vercel (`vercel.json`) with `trailingSlash: false`, HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, strict CSP, `X-Robots-Tag: noindex, nofollow` on `/404.html` and `/admin/(.*)`, 301/308 redirects (`/demo/al-sayab` → `/demo/dubai-real-estate`, `/projects` → `/work`), and SPA rewrites to `/index.html`.
- **Head Management:** Dual system:
  - Static base `<head>` + global JSON-LD (`Organization`, `Person` x2, `WebSite`) in `index.html:21-126`.
  - Runtime DOM mutation via `useSeoMeta()` in `src/lib/seo.ts:42-84`.
  - Post-build HTML shell cloning via `scripts/prerender-seo.mjs` (`npm run build` = `tsc -b && vite build && node scripts/prerender-seo.mjs`), which outputs 25 public route shells + 1 private `/admin/applications` `noindex` shell in `dist/`.
- **Git Reconciliation (Verified):** Branched `seo/aeo-geo-program` from `origin/main` (`d8fe20f`). Reviewed local-only commit `d585e91`: its `src/lib/seo.ts` `document.title` fix is already in `origin/main`; its Gandhinagar/co-founder links and positioning updates are superseded by B2/B8. Uncommitted local WIP was stashed safely (`wip-before-origin-main-reconcile`).

---

## 2. Verification of Known Issues (Section 3)

| # | Observation | Status | Verified Evidence |
|---|---|---|---|
| 1 | Google Business Panel: "DuoKarma, College in Dahod" (Fakhri Tower, Govindnagar, Dahod 389151) vs. Gandhinagar on site | **Unknown** (external GBP) / **Verified** (site says Gandhinagar) | `index.html:78-83`, `src/components/landing/About.tsx:74`, `src/components/landing/Footer.tsx:94` all state Gandhinagar, Gujarat, India. No street address is published in repo. |
| 2 | Positioning conflicts ("agency" / "digital solutions") | **Verified** | `"Software Engineering & AI Agency"` appears in `index.html:36,54`, `public/manifest.json:4`, `src/components/landing/Hero.tsx:189`, `src/data/founders.ts:84,86,111,113,183`, `src/pages/founders-index.tsx:19`, `src/pages/founder-detail.tsx:100`, `scripts/prerender-seo.mjs:20,25,27,33,35`, `api/_chat/knowledge.mjs:10,13`, and live `https://duokarma.in/` `<title>`/`og:description`/JSON-LD. `"technology and digital solutions company"` appears in `index.html:22,63`, `src/components/landing/About.tsx:60`, `src/data/founders.ts:4,25,30`, `scripts/prerender-seo.mjs:288,296,304`. |
| 3 | `www.duokarma.in` URLs indexed (`/About`, `/services/erp-crm-systems`) | **Verified** | `curl.exe` checks: `http://www.duokarma.in/` → `308` → `https://www.duokarma.in/` → `308` → `https://duokarma.in/` (2 hops). `https://www.duokarma.in/About` → `308` → `https://duokarma.in/About` → `404` (`noindex, nofollow`). `https://duokarma.in/services/erp-crm-systems` → `404`. `https://duokarma.in/about/` → `308` → `https://duokarma.in/about` (`200`). |
| 4 | ERP/CRM page title appearing as `"DuoKarma"` | **Verified** (404 on live) | `https://duokarma.in/services/erp-crm-systems` currently returns HTTP `404` (`Page Not Found | DuoKarma`). No `/services/*` route exists in local `src/App.tsx`. |
| 5 | Text fetch of `/about`, `/services`, `/work` returned ~0–1 lines | **Verified** | All 21 pre-rendered `dist/**/index.html` files contain `<div id="root"></div>` with **0 body words** and **no `<h1>`** in raw HTML (`scripts/prerender-seo.mjs` only rewrites `<head>`). Live `/about` has only a 1-sentence `<noscript>` fallback. Content depends entirely on client-side JS execution. |
| 6 | Moiz Dheela LinkedIn headline "Founder @ DuoKarma" | **Unknown** (external) | Local repo consistently uses `Co-Founder` for both Moiz Dheela and Hatim Suttar (`src/data/founders.ts:66,93`). |
| 7 | Name collision with Cuban music act Dúo Karma (`duokarma.com`) | **Inferred** | No links to `duokarma.com` exist in repo; entity disambiguation relies on pairing DuoKarma with "technology and software engineering company", Gandhinagar, and both co-founders. |
| 8 | AI Overview "founded around May 2026" | **Unknown** | No `foundingDate` property exists in `index.html` Organization JSON-LD (`index.html:50-92`). |
| 9 | LinkedIn job listing "Sales Assistant at DuoKarma" | **Unknown** (external) | Not present in repository. |

---

## 3. Route Inventory (Local Build `dist/` vs. Live `https://duokarma.in`)

| Route | Live Status | Local `dist/` Status | Canonical | Title (Local Build) | H1 in Raw HTML | Body Words (Raw HTML) | JSON-LD Types (Raw HTML) | In Local Sitemap |
|---|---|---|---|---|---|---|---|---|
| `/` | `200` | Pre-rendered | `https://duokarma.in/` | `DuoKarma | Custom Software, ERP/CRM & AI Solutions` | No | 0 | `Organization, Person (x2), WebSite` | Yes |
| `/founders` | `200` | Pre-rendered | `https://duokarma.in/founders` | `DuoKarma Founders | Moiz Dheela & Hatim Suttar` | No | 0 | Base + `CollectionPage, FAQPage, BreadcrumbList` | Yes |
| `/founders/moiz-dheela` | `200` | Pre-rendered | `https://duokarma.in/founders/moiz-dheela` | `Moiz Dheela — Co-Founder of DuoKarma | Software Engineering & AI Agency` | No | 0 | Base + `ProfilePage, BreadcrumbList` | Yes |
| `/founders/hatim-suttar` | `200` | Pre-rendered | `https://duokarma.in/founders/hatim-suttar` | `Hatim Suttar — Co-Founder of DuoKarma | Software Engineering & AI Agency` | No | 0 | Base + `ProfilePage, BreadcrumbList` | Yes |
| `/work` | `200` | Pre-rendered | `https://duokarma.in/work` | `Selected Work | DuoKarma` | No | 0 | Base + `CollectionPage, BreadcrumbList` | Yes |
| `/work/:slug` (10 routes) | `200` | Pre-rendered | `https://duokarma.in/work/:slug` | `{NAME} — {Category} | DuoKarma` | No | 0 | Base only (route `SoftwareApplication` + `BreadcrumbList` added only by JS) | Yes |
| `/insights` | `200` | Pre-rendered | `https://duokarma.in/insights` | `Engineering Insights & Guides | DuoKarma` | No | 0 | Base only (`Blog` + `BreadcrumbList` added only by JS) | Yes |
| `/insights/:slug` (3 routes) | `200` | Pre-rendered | `https://duokarma.in/insights/:slug` | `{Title} | DuoKarma Insights` | No | 0 | Base only (`Article` + `BreadcrumbList` added only by JS) | Yes |
| `/demo/dubai-real-estate` | `200` | Pre-rendered | `https://duokarma.in/demo/dubai-real-estate` | `Dubai Real Estate Interactive Demo | DuoKarma` | No | 0 | Base only | Yes |
| `/privacy-policy` | `200` | Pre-rendered | `https://duokarma.in/privacy-policy` | `Privacy Policy | DuoKarma` | No | 0 | Base only | Yes |
| `/cookie-policy` | `200` | Pre-rendered | `https://duokarma.in/cookie-policy` | `Cookie Policy | DuoKarma` | No | 0 | Base only | Yes |
| `/about`, `/services`, `/contact` | `200` (live) | **Missing in local repo** | — | — | — | — | — | Live only |
| `/admin/applications` | — | SPA rewrite | `noindex, nofollow` (JS) | `Freelancer Applications | DuoKarma Admin` | No | 0 | Base only | No |
| Unknown URL (`/non-existent-404-test`) | `404` | `404.html` | None | `Page Not Found | DuoKarma` | Yes | ~17 | None | No |

---

## 4. Technical, On-Page, Schema & Performance Findings

1. **Pre-rendering ships empty `<body>` (Verified):** `scripts/prerender-seo.mjs` only swaps `<title>`, `<meta>`, `<link rel="canonical">`, and injects `#dk-route-schema` for 4 of 21 routes (`/founders`, `/founders/*`, `/work`). All 21 HTML files have `0` body words without JavaScript, and `/work/:slug`, `/insights`, `/insights/:slug` lack their route-specific JSON-LD in raw HTML.
2. **Duplicate / Broken Navigation & Missing Route Parity (Verified):** `Nav.tsx:29` links to `#services`, but `Services.tsx` is not mounted in `src/pages/landing.tsx`. Live site has `/about`, `/services`, `/contact` in `sitemap.xml` while local `HEAD` does not.
3. **Dual `<h1>` on Homepage (Verified):** `SilkCurtainIntro.tsx:692` renders `<h1 className="wordmark">` while `Hero.tsx:173` renders the main `<h1>`.
4. **Heavy Hero Media & JS Bundle (Verified):**
   - `public/homepage.mp4` is **21.6 MB** and `public/homepage-mobile.mp4` is **9.8 MB**, both loaded with `preload="auto"` (`Hero.tsx:136`).
   - `dist/assets/vendor-three-DpnIL92j.js` is **964.94 kB** (263.27 kB gzip), `dist/assets/index-QvMTZGcX.js` is **316.96 kB** (98.57 kB gzip).
   - **Lighthouse & CrUX Field Data:** **Unknown** — no local Lighthouse CLI run or CrUX/Search Console field dataset was available in this read-only session.
5. **Structured Data Gaps (Verified):**
   - `index.html:54` sets `"alternateName": "DuoKarma — Software Engineering & AI Agency"`.
   - `index.html:50-92` `Organization` lacks `sameAs` in local `HEAD` (though live site has Instagram `sameAs`).
   - `Person` `@id`s currently use `https://duokarma.in/#moiz-dheela` and `https://duokarma.in/#hatim-suttar` (target graph specifies `https://duokarma.in/founders/moiz-dheela#person` and `https://duokarma.in/founders/hatim-suttar#person`).
   - `InsightsDetailPage` (`src/pages/insights-detail.tsx:28`) sets `author: { '@id': ORGANIZATION_ID }` instead of a named `Person` co-founder.
   - `WorkDetailPage` (`src/pages/work-detail.tsx:20`) marks all client projects as `SoftwareApplication` even when they are bespoke client deployments rather than public SaaS products.
6. **Lint & Build Baseline (Verified):**
   - `npm run lint` (`oxlint`): **0 errors, 4 warnings** (`use-consent.tsx`, `dubai-real-estate-demo.tsx`, `api/freelancer-apply.mjs`, `button.tsx`).
   - `npm run build`: **Succeeded** in 7.90s (`tsc -b && vite build && node scripts/prerender-seo.mjs`).
7. **2026 Official Search & AI Guidance (Verified via `search_web`):**
   - **Google:** AI Overviews / AI Mode rely on core ranking and quality systems; no special `llms.txt` or AI schema is needed. FAQ rich results remain restricted to authoritative government/health sites, though visible Q&A format helps extraction.
   - **OpenAI:** `OAI-SearchBot` controls ChatGPT Search citations; `GPTBot` controls model training. They are independent in `robots.txt`.
   - **Perplexity:** `PerplexityBot` (search indexing, not training) respects `robots.txt`; `Perplexity-User` (on-demand user fetcher) generally ignores `robots.txt`.
   - **Bing / Copilot:** Bing Webmaster Tools provides an AI Performance report; Bingbot powers Search and Copilot; accurate Schema.org JSON-LD and IndexNow support AI grounding.
8. **GEO Prompt Baseline (Section 11):** **Unknown** — signed-out/fresh-session runs across Google AI Overview, ChatGPT, Perplexity, Gemini, and Copilot have not yet been executed and logged.

---

## 5. Prioritised Backlog

| ID | Issue | Evidence | Impact | Effort | Risk | Class | Phase |
|---|---|---|---|---|---|---|---|
| B1 | Reconcile local `main` with `origin/main` (10 remote commits incl. `/about`, `/services`, `/contact`) | `git status`; live `sitemap.xml` | High | S | Med | A | Phase 1 |
| B2 | Replace all `"agency"` / `"digital solutions"` brand positioning with **Technology & Software Engineering Company** across copy, `<title>`, meta, OG/Twitter, `manifest.json`, `knowledge.mjs`, and JSON-LD | `index.html:22,36,54,63`; `Hero.tsx:189`; `About.tsx:60`; `founders.ts`; `prerender-seo.mjs` | High | M | Low | A | Phase 1 |
| B3 | Resolve Dahod "College" Google Business Profile & address conflict; claim/correct GBP | Google search observation #1 | High | M | High | B | Phase 1 |
| B4 | Fix `www.duokarma.in` → `https://duokarma.in` 2-hop redirect (`http://www` → `https://www` → `https://`) to 1 hop, and verify `/About` / `/services/erp-crm-systems` | `curl.exe` status checks | High | S | Low | A/B | Phase 1 |
| B5 | Update LinkedIn (company + Moiz "Co-Founder @ DuoKarma"), Contra, and Instagram descriptions | External observation #2, #6, #9 | High | S | Low | B | Phase 1 |
| B6 | Set up Google Search Console (domain property + sitemap + AI inclusion check) & Bing Webmaster Tools | `robots.txt`, `sitemap.xml` | High | S | Low | B | Phase 1 |
| B7 | Ship real pre-rendered HTML body content, `<h1>`, links, and route JSON-LD (for all indexable routes including `/work/*`, `/insights/*`) in `dist/` | `dist/` HTML audit (`bodyWords=0`, `h1=False`) | High | L | Med | A | Phase 2 |
| B8 | Unify entity graph (`#organization`, `#website`, `/founders/moiz-dheela#person`, `/founders/hatim-suttar#person`) in one shared source; fix `Article` author & `SoftwareApplication` misuse | `index.html:46-129`; `founders.ts`; `work-detail.tsx`; `insights-detail.tsx` | High | M | Low | A | Phase 2 |
| B9 | Fix dual `<h1>` (`SilkCurtainIntro.tsx:692`), broken `#services` nav target (`Nav.tsx:29`), and generate `sitemap.xml` at build time from routes | `SilkCurtainIntro.tsx`; `Nav.tsx`; `public/sitemap.xml` | Med | M | Low | A | Phase 2 |
| B10 | Compress/optimize hero videos (`21.6 MB` / `9.8 MB`) and change `preload="auto"` to `metadata` or lazy load after LCP; run Lighthouse mobile/desktop baseline | `public/homepage*.mp4`; `Hero.tsx:136` | High | M | Med | A | Phase 2 |
| B11 | Add automated SEO build checks (unique title/canonical, 1 `<h1>`, valid JSON-LD, sitemap-route parity) | `scripts/prerender-seo.mjs` | Med | S | Low | A | Phase 2 |
| B12 | Expand service, founder, and case-study pages (3–4 real case studies + 12-week editorial cadence of 2 pieces/month) | `seo-insights.ts`; `folio-projects.ts` | High | L | Low | C | Phase 3 |
| B13 | Run & log 20-prompt GEO baseline across AI systems + competitor gap analysis | Section 11 & 12 | Med | M | Low | C | Phase 3 |
