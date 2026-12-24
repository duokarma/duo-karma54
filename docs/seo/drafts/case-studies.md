# Case Study Drafts (B12)

> **Rule:** Every fact below is sourced strictly from `src/components/landing/magazine/folio-projects.ts`. Missing client permissions, dates, and measurable outcome metrics are marked `[GAP: ...]` and must be filled/verified by a founder before publishing.

---

## Draft 1: TEN11 — Luxury Salon Operating System (`/work/ten11`)
- **Primary Query Target:** `salon management software India`, `custom salon admin portal`
- **Verified Stack:** React, TypeScript, Tailwind CSS, Supabase, jsPDF
- **Problem:** Daily client visits, stylist records, stock usage, and branch finances needed to move out of scattered records into one reliable, protected operating portal.
- **Architecture & Decisions:** Role-secured React and Supabase administration platform with real-time branch overview, automated PDF GST invoicing, QR receipt verification, and daily expense ledgers.
- **Gaps to Fill Before Publishing:**
  - `[GAP: Client permission for full case study naming & quotes]`
  - `[GAP: Verified operational outcome (e.g., billing time saved, number of staff/branches using it)]`
  - `[GAP: Trade-offs & what we would change in v2]`

---

## Draft 2: ALVOUN — Field Sales & Route Operations PWA (`/work/alvoun`)
- **Primary Query Target:** `field sales PWA`, `offline route operations web app`
- **Verified Stack:** Next.js, TypeScript, Prisma, LibSQL, Leaflet
- **Problem:** Distributed field sales reps and office staff needed fast mobile access to route assignments, billing, and stock batches without maintaining separate native apps.
- **Architecture & Decisions:** Next.js installable Progressive Web App backed by Prisma and LibSQL with encrypted session auth, interactive Leaflet territory maps, Excel exports, and offline-friendly field workflows.
- **Gaps to Fill Before Publishing:**
  - `[GAP: Client permission & sector context]`
  - `[GAP: Offline sync conflict-resolution notes from engineering]`
  - `[GAP: Verified field adoption / route count metrics]`

---

## Draft 3: PATHWAY — Education Consultancy & Admin CRM (`/work/pathway`)
- **Primary Query Target:** `education consultancy CRM`, `admissions management portal`
- **Verified Stack:** Next.js, TypeScript, Supabase, Recharts, Cloudflare R2
- **Problem:** Students needed clear guidance on exam dates, intakes, and visa steps while counsellors needed a centralized CRM to organize inquiries and student documents.
- **Architecture & Decisions:** Two connected web applications: a public showcase with live intake tickers and consultation booking, synced to an internal CRM with Cloudflare R2 vault storage and web push alerts.
- **Gaps to Fill Before Publishing:**
  - `[GAP: Client permission from Pathway Education Consultancy]`
  - `[GAP: Security/privacy design notes for student document vault]`
  - `[GAP: Verified inquiry/counselling workflow impact]`

---

## Draft 4: DUOKARMA GYMOS — Offline-First Gym Management OS (`/work/duokarma-gymos`)
- **Primary Query Target:** `offline gym management software India`, `desktop gym billing software GST`
- **Verified Stack:** Electron, React, TypeScript, SQLite (WAL), Kysely
- **Problem:** Gyms cannot afford front-desk downtime during internet outages and require strict isolation of member records, payments, and branding per location.
- **Architecture & Decisions:** Electron + React desktop application running SQLite in WAL mode with Kysely, hardware QR/RFID check-in, AES-256-GCM encrypted backups, RBAC, and Ed25519 offline licensing.
- **Gaps to Fill Before Publishing:**
  - `[GAP: Public availability / licensing status]`
  - `[GAP: Benchmark numbers for SQLite WAL check-in speed or backup size]`
