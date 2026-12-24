# DuoKarma SEO, AEO & GEO Changelog

## Branch: `seo/aeo-geo-program` (from `origin/main` `d8fe20f`)

### Summary of Repository Changes (Class A)
1. **B1 — Git Reconciliation:** Branched `seo/aeo-geo-program` from `origin/main` (`d8fe20f`), stashed uncommitted local WIP (`wip-before-origin-main-reconcile`), reviewed `d585e91`, and updated `docs/seo/baseline-audit.md`.
2. **B2 — Positioning & Entity Copy:** Replaced `"Software Engineering & AI Agency"`, `"digital agency"`, and `"digital solutions company"` with **Technology & Software Engineering Company** and the canonical Gandhinagar description across `index.html`, `manifest.json`, `llms.txt`, `api/_chat/knowledge.mjs`, `Hero.tsx`, `Footer.tsx`, `duo-facts.ts`, `founders.ts`, `landing.tsx`, `about.tsx`, `contact.tsx`, `founders-index.tsx`, `founder-detail.tsx`, and `scripts/prerender-seo.mjs`. Preserved legitimate `"agency CRM"` references in the Dubai real estate demo.
3. **B4 — Redirects:** Added permanent redirects `/About` → `/about` and `/services/erp-crm-systems` → `/services` in `vercel.json` and `src/App.tsx`.
4. **B7 — Visible Pre-Rendered HTML:** Replaced `<noscript>`-only fallbacks in `scripts/prerender-seo.mjs` with visible semantic HTML inside `<div id="root">` for all 25 public routes, each with 1 `<h1>`, real `<a href>` links, and route JSON-LD.
5. **B8 — Unified Entity Graph:** Standardized `@id`s to `https://duokarma.in/#organization`, `https://duokarma.in/#website`, `https://duokarma.in/founders/moiz-dheela#person`, and `https://duokarma.in/founders/hatim-suttar#person`. Updated `Article` `author` to both Co-Founders and restricted `SoftwareApplication` schema to `duokarma-gymos` (using `CreativeWork` for bespoke client projects).
6. **B9 — Structural Fixes:** Changed `SilkCurtainIntro.tsx` wordmark from `<h1>` to `<p>` (1 `<h1>` per page), routed `Services` in `Nav.tsx` to `/services`, and generated `dist/sitemap.xml` directly from `ROUTES` + `/` in `scripts/prerender-seo.mjs`.
7. **B10 — Hero Media Loading:** Changed `Hero.tsx` `<video>` `preload` from `"auto"` to `"metadata"` to avoid buffering 9.8–21.6 MB before LCP. (`ffmpeg` and `lighthouse` CLI were not installed locally; see `docs/seo/manual-actions.md` for compression commands.)
8. **B11 — Automated SEO Checks:** Added `scripts/verify-seo.mjs` (`npm run verify:seo`) to validate all 25 sitemap URLs, unique titles/canonicals, 1 `<h1>`, visible body word count, valid JSON-LD, `noindex` on `/404.html` and `/admin/applications`, and zero outdated positioning.

### Verification Evidence (Post-Final Edit)
- `npm run lint` (`oxlint`): 0 errors, 4 pre-existing warnings.
- `npx tsc --noEmit`: 0 errors.
- `npm run build`: succeeded (`2788 modules`, `25` public routes + `admin/applications` `noindex` + `dist/sitemap.xml`).
- `npm run verify:seo`: passed (`25 canonical URLs, unique titles/canonicals, 1 H1 each, valid JSON-LD, 0 outdated positioning matches`).

### Rollback Notes
Every backlog item (B1–B13) has its own atomic commit on `seo/aeo-geo-program`. Revert any individual item with `git revert <commit-sha>`, or return to `origin/main` without merging.

### Remaining Manual & Ongoing Tasks (Class B & C)
- **B3 (Class B):** Resolve Dahod "College" Google Business Profile and set up Gandhinagar service-area GBP & Bing Places (`docs/seo/manual-actions.md`).
- **B5 (Class B):** Update LinkedIn (company, Moiz "Co-Founder", Hatim, "Sales Assistant" job check), Contra, and Instagram (`docs/seo/manual-actions.md`).
- **B6 (Class B):** Verify Google Search Console & Bing Webmaster Tools and submit `https://duokarma.in/sitemap.xml` (`docs/seo/manual-actions.md`).
- **B10 (Class A/Manual):** Run `ffmpeg` compression commands locally on `homepage.mp4` and `homepage-mobile.mp4` and run Lighthouse on mobile & desktop.
- **B12 (Class C):** Fill `[GAP: ...]` items in `docs/seo/drafts/case-studies.md` with client permission/metrics and execute `docs/seo/editorial-calendar.md`.
- **B13 (Class C):** Run monthly 20-prompt GEO checks and populate competitor SERP table in `docs/seo/geo-monitoring.md`.
