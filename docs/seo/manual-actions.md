# DuoKarma Manual Actions & Ready-to-Paste Copy (B3, B5, B6, B10)

These tasks require account access outside the repository and are left for manual execution.

---

## B3: Resolve Google Business Profile ("College in Dahod") & Set Up Local Listings

### Step 1: Report / Remove the Erroneous Dahod Listing
1. Search Google for `DuoKarma Dahod` or `DuoKarma Fakhri Tower Govindnagar Dahod`.
2. On the Knowledge/Business Panel, click **Suggest an edit** → **Close or remove** (if it is not your business) or **Change name or other details** if it is an old/misclassified listing you own.
   - If you do **not** own it and it is a real college/unrelated entity misnamed DuoKarma, choose **Doesn't exist here** or **Place is permanently closed / moved** or report via Google Business Profile Help: `https://support.google.com/business/gethelp`.
   - If you **do** own it, claim it first, change category to **Software company**, and remove the Dahod street address if you operate in Gandhinagar.

### Step 2: Set Up DuoKarma's Official Google Business Profile (Only if Eligible)
1. Go to `https://business.google.com/` and sign in with your official business Google account.
2. Business name: `DuoKarma`
3. Primary category: `Software company` (secondary: `Computer consultant` if applicable).
4. **Address / Service-Area Rule:** Since no verified public street premises is confirmed yet, select **No** for *"Do you want to add a location customers can visit?"* and configure as a **Service-area business** covering `Gandhinagar, Gujarat, India` and `Ahmedabad, Gujarat, India`.
5. Website: `https://duokarma.in` | Phone: `+91 9313846266`.

### Step 3: Bing Places
1. Go to `https://www.bingplaces.com/`, import from Google Business Profile once verified (or create manually with the exact same name, category `Software company`, phone, website, and service area).

---

## B5: External Brand Consistency (Ready-to-Paste Copy)

### Canonical Short Description (160–240 chars)
> DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar. We build custom software, SaaS products, web applications, ERP and CRM systems, and AI automation for businesses.

### 1. LinkedIn Company Page (`DuoKarma`)
- **Tagline:** `Technology & Software Engineering Company | Custom Software, SaaS, ERP/CRM & AI Systems`
- **Industry:** `Software Development` (or `IT Services and IT Consulting`)
- **Headquarters:** `Gandhinagar, Gujarat, India`
- **Website:** `https://duokarma.in`
- **About / Overview:**
  > DuoKarma is a technology and software engineering company in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar.
  >
  > We engineer custom software, SaaS products, web applications, ERP and CRM platforms, role-based admin portals, and AI-powered business automation for companies in India and worldwide.
  >
  > Core capabilities:
  > • Custom Business Software & Internal Operations Systems
  > • Custom ERP, CRM & Multi-Branch Management Portals
  > • Full-Stack Web Applications & Progressive Web Apps (PWAs)
  > • Grounded AI Assistants & Workflow Automation
  > • UI/UX Engineering & Product Architecture
- **Action on Job Post ("Sales Assistant at DuoKarma"):**
  1. Go to your LinkedIn Company Page → **Admin view** → **Jobs** (or **Manage** → **Jobs**).
  2. Check if the "Sales Assistant at DuoKarma" posting is active and yours. If it is outdated or uses an old "agency" description, close it or update its company/role description.

### 2. LinkedIn Personal Profiles (Equal Co-Founders)
- **Moiz Dheela (`https://www.linkedin.com/in/moiz-dheela-7829bb31b/`):**
  - **Headline:** `Co-Founder at DuoKarma | Technology & Software Engineering Company — Custom Software, SaaS & ERP/CRM`
  - **Experience Title:** `Co-Founder` (never `Founder`)
- **Hatim Suttar:**
  - **Headline:** `Co-Founder at DuoKarma | Technology & Software Engineering Company — Full-Stack Architecture & AI Systems`
  - **Experience Title:** `Co-Founder` (never `Founder`)

### 3. Contra (`https://contra.com/hatim_suttar_i35iuwhz` and any project listings)
- Replace any `"digital agency"` or `"software engineering and AI agency"` phrasing in bio and project descriptions with:
  > Co-Founder at DuoKarma, a technology and software engineering company in Gandhinagar, Gujarat, India building custom software, SaaS products, web applications, ERP/CRM systems, and AI automation.

### 4. Instagram (`https://www.instagram.com/duokarma53/`)
- **Bio:**
  > Technology & Software Engineering Company
  > Custom Software · SaaS · ERP/CRM · Web Apps · AI Systems
  > Co-founded by Moiz Dheela & Hatim Suttar · Gandhinagar, India
  > duokarma.in

---

## B6: Google Search Console & Bing Webmaster Tools

### Google Search Console
1. Open `https://search.google.com/search-console/welcome`.
2. Choose **Domain** property type and enter `duokarma.in`.
3. Copy the TXT DNS record and add it in your DNS provider (Vercel Domains / Cloudflare / Registrar), then click **Verify**.
4. Go to **Sitemaps** → enter `https://duokarma.in/sitemap.xml` → click **Submit**.
5. Go to **URL Inspection** → inspect `https://duokarma.in/`, `https://duokarma.in/about`, `https://duokarma.in/services`, `https://duokarma.in/founders/moiz-dheela`, `https://duokarma.in/founders/hatim-suttar` and click **Request Indexing** after deploying.
6. Check **Settings** / Search Console Insights & Performance reports for AI/search appearance and crawl errors.

### Bing Webmaster Tools
1. Open `https://www.bing.com/webmasters` and sign in.
2. Import from Google Search Console (fastest) or verify `https://duokarma.in` via DNS/HTML.
3. Go to **Sitemaps** → submit `https://duokarma.in/sitemap.xml`.
4. Enable **IndexNow** (optional API key file in `public/`) for instant URL updates.
5. Monitor the **AI Performance** report for Copilot and Bing AI citations.

---

## B10: Video Compression Commands (Run Locally with `ffmpeg`)

`ffmpeg` was not installed in the build environment. Keep the original files as backups and run:

```powershell
# Desktop hero video (target ~3-5 MB, 1080p CRF 28, faststart for streaming)
ffmpeg -i public/homepage.mp4 -vcodec libx264 -crf 28 -preset slow -movflags +faststart -an public/homepage-compressed.mp4

# Mobile hero video (target ~1.5-2.5 MB, 720p CRF 29, faststart)
ffmpeg -i public/homepage-mobile.mp4 -vf "scale=720:-2" -vcodec libx264 -crf 29 -preset slow -movflags +faststart -an public/homepage-mobile-compressed.mp4
```
Then verify visual quality and replace `public/homepage.mp4` / `public/homepage-mobile.mp4` (keeping originals archived outside `public/`).
