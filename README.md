# 🗺️ Sitemap Comparator
**See exactly where your competitor is winning — and where they're not.**

A free, open-source SEO competitive intelligence tool that compares two websites' sitemaps side-by-side — in seconds. No login. No payment. No fluff.

[![Live App](https://img.shields.io/badge/Live%20App-Vercel-000000?style=flat-square&logo=vercel)](https://sitemap-comparator.vercel.app)
[![Built by Sankar](https://img.shields.io/badge/Built%20by-Sankar%20Gurumurthy-2563eb?style=flat-square)](https://www.linkedin.com/in/sankar-gurumurthy-a1044a136/)
[![GitHub](https://img.shields.io/badge/GitHub-sg--sankar-111827?style=flat-square&logo=github)](https://github.com/sg-sankar)

---

## 🚀 Try it live
**[https://sitemap-comparator.vercel.app](https://sitemap-comparator.vercel.app)**

No signup. No install. Just paste two URLs and go.

---

## What it does

Paste any `robots.txt` or `sitemap.xml` URL for two competing sites and get a full side-by-side breakdown of their content architecture:

- **Overview** — total URLs, sitemaps processed, and errors per site at a glance
- **URL Analysis** — exactly which URLs are unique to each site and which are shared — all exportable as CSV
- **N-Gram Analysis (1–5)** — the words and phrases dominating each site's URL structure — reveals content strategy and keyword gaps instantly
- **Directory Breakdown** — side-by-side directory tree at depth 1, 2, 3 or full — shows where each site is investing content budget
- **Freshness Comparison** — lastmod date bucketing with grouped bar charts — see who's publishing actively and who's gone quiet
- **Signals** — changefreq and priority comparison across both sites

---

## Who it's for

SEO professionals who want to understand a competitor's content strategy without paying for expensive tools. This tells you:

- Which content areas your competitor has that you don't (and vice versa)
- Where they're actively publishing vs where they've abandoned content
- How their URL and keyword strategy compares to yours
- Which directories are growing and which are stale
- Content gaps you can exploit — surfaced from the sitemap, not guesswork

---

## Supports

- `robots.txt` — auto-discovers all sitemaps for both sites
- `sitemap.xml` — direct sitemap files
- Sitemap index files — fetches all child sitemaps automatically
- Nested sitemaps — multi-level index files, no depth limit
- Deduplication — visited-set prevents double-fetching the same sitemap

---

## Run locally

```bash
git clone https://github.com/sg-sankar/sitemap-comparator
cd sitemap-comparator
npm install
npm run dev
# Open http://localhost:3000
```

---

## Stack

| Tool | Purpose |
|------|---------|
| [Next.js](https://nextjs.org) | App framework |
| [Vercel](https://vercel.com) | Hosting & serverless API |
| [Recharts](https://recharts.org) | Charts |

---

## Built by
**Sankar Gurumurthy** — Head of AI SEO & Marketing Data Scientist

[LinkedIn](https://www.linkedin.com/in/sankar-gurumurthy-a1044a136/) · [GitHub](https://github.com/sg-sankar)

---

*Open source · Free forever · No login required*
