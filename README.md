# DuoKarma Official Website (`https://duokarma.in`)

**DuoKarma** is an independent technology and software company that builds custom software, web platforms, mobile applications, business management systems and intelligent automation solutions.

Co-Founded by **Hatim Suttar** and **Moiz Dheela**.

> Note: **DuoKarma Business Hub** is an internal business management platform developed exclusively for DuoKarma's own internal operations—separate from the public website and client software systems presented here.

## Stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4 + Framer Motion
- React Router v7 (pre-rendered SEO HTML shells via `scripts/prerender-seo.mjs`)
- Vercel Serverless APIs (`api/`)

## Commands

```bash
npm install
npm run dev        # local dev server
npm run lint       # oxlint static checks
npm run build      # tsc -b && vite build && node scripts/prerender-seo.mjs
npm run verify:seo # validates canonical URLs, JSON-LD, sitemap, and identity rules
```
