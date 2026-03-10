# 🗺️ Sitemap Comparator

**SEO Competitive Intelligence Tool** — Compare two websites' sitemaps side-by-side.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/sitemap-comparator)

## Features

- **Overview** — Sitemaps processed, total URLs, errors per site
- **URL Analysis** — Unique to A, Unique to B, Shared URLs — all downloadable as CSV
- **N-Grams (1–5)** — Competitive keyword gap analysis with rank comparison
- **Directories** — Side-by-side directory tree with depth tabs (1/2/3/All)
- **Freshness** — lastmod date bucket comparison with grouped bar charts
- **Signals** — changefreq & priority comparison
- **Recursive parsing** — robots.txt → sitemap index → child sitemaps → URLs (no depth limit)
- **Deduplication** — Visited-set prevents double-fetching the same sitemap
- **CSV downloads** — Every section has a download button

---

## 🚀 Deploy to Vercel (Free)

### Step 1 — Push to GitHub

```bash
# Create a new GitHub repo, then:
git init
git add .
git commit -m "Initial commit: Sitemap Comparator v1"
git remote add origin https://github.com/YOUR_USERNAME/sitemap-comparator.git
git push -u origin main
```

### Step 2 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → Sign up / Log in with GitHub
2. Click **"Add New Project"**
3. Import your `sitemap-comparator` repository
4. Leave all settings as default (Next.js is auto-detected)
5. Click **"Deploy"**
6. ✅ Your app is live at `https://sitemap-comparator-xxx.vercel.app`

### Step 3 — Custom Domain (optional)

In Vercel dashboard → Settings → Domains → Add your domain.

---

## 💻 Run Locally

```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## ⚠️ Important Notes

### Vercel Hobby Tier — 10s Function Timeout
The free Vercel plan limits serverless functions to **10 seconds**. For large sites with many sitemaps, this may not be enough.

**Solutions:**
- Upgrade to Vercel Pro ($20/mo) → functions get up to 60s
- Or use `robots.txt` input (often faster than sitemap index)

### CORS
Sitemaps are fetched **server-side** via the Vercel API route, so there are no CORS issues regardless of the target site.

### URL Cap
Max **500,000 URLs per site** to prevent memory issues. A warning banner appears if the cap is hit.

### Gzipped Sitemaps
`.xml.gz` sitemaps are not currently supported. Most sites also serve uncompressed versions.

---

## 📁 Project Structure

```
sitemap-comparator/
├── pages/
│   ├── index.js              ← Main app (input + loading + results)
│   └── api/
│       └── fetch-sitemap.js  ← Server-side sitemap fetcher (CORS proxy)
├── components/
│   ├── OverviewTab.js
│   ├── URLAnalysisTab.js
│   ├── NGramsTab.js
│   ├── DirectoriesTab.js
│   ├── FreshnessTab.js
│   └── SignalsTab.js
├── utils/
│   ├── ngramEngine.js        ← 1–5 gram extraction & comparison
│   ├── directoryUtils.js     ← Directory tree building
│   ├── freshnessUtils.js     ← lastmod bucketing
│   └── csvExporter.js        ← CSV download helper
├── styles/
│   └── globals.css
└── README.md
```

---

## 🔮 Planned (v2)

- Support for 3+ sites simultaneously
- Upload .xml file directly
- Sitemap diff (track changes over time)
- Page speed / Core Web Vitals integration
- Export full report as PDF

---

Built with Next.js · Deployed on Vercel · Free to use
