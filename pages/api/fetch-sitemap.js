// pages/api/fetch-sitemap.js
export const config = { api: { responseLimit: false }, maxDuration: 60 };

const MAX_URLS = 500000;
const MAX_SITEMAPS = 500;
const FETCH_TIMEOUT = 20000;
const CONCURRENCY = 5;

async function fetchUrl(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SitemapComparator/1.0; +https://sitemap-comparator.vercel.app)',
        Accept: 'application/xml,text/xml,text/plain,*/*',
      },
      redirect: 'follow',
    });
    clearTimeout(t);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } catch (e) {
    clearTimeout(t);
    throw e;
  }
}

function normUrl(raw) {
  try { return new URL(raw.trim()).href; } catch { return raw.trim(); }
}

function normKey(url) {
  return url.toLowerCase().replace(/\/+$/, '');
}

function extractTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>\\s*(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?\\s*<\\/${tag}>`, 'i'));
  return m ? m[1].trim() : '';
}

function detectType(text, url) {
  if (text.includes('<sitemapindex')) return 'index';
  if (text.includes('<urlset')) return 'urlset';
  const lower = url.toLowerCase();
  if (lower.includes('robots.txt') || text.toLowerCase().startsWith('user-agent')) return 'robots';
  if (text.toLowerCase().includes('sitemap:')) return 'robots';
  return 'unknown';
}

function parseRobots(text) {
  return text.split('\n')
    .map(l => l.match(/^sitemap:\s*(.+)/i))
    .filter(Boolean)
    .map(m => m[1].trim())
    .filter(u => /^https?:\/\//i.test(u));
}

function parseSitemapIndex(text) {
  const locs = [];
  const blocks = text.match(/<sitemap[\s\S]*?<\/sitemap>/gi) || [];
  for (const b of blocks) {
    const loc = extractTag(b, 'loc');
    if (loc && /^https?:\/\//i.test(loc)) locs.push(loc);
  }
  // fallback: all <loc> tags
  if (!locs.length) {
    const all = [...text.matchAll(/<loc[^>]*>([\s\S]*?)<\/loc>/gi)];
    for (const m of all) {
      const u = m[1].replace(/<!\[CDATA\[/, '').replace(/\]\]>/, '').trim();
      if (/^https?:\/\//i.test(u)) locs.push(u);
    }
  }
  return [...new Set(locs)];
}

function parseUrlset(text) {
  const urls = [];
  const blocks = text.match(/<url[\s\S]*?<\/url>/gi) || [];
  for (const b of blocks) {
    const loc = extractTag(b, 'loc');
    if (!loc || !/^https?:\/\//i.test(loc)) continue;
    urls.push({
      loc,
      lastmod:     extractTag(b, 'lastmod'),
      changefreq:  extractTag(b, 'changefreq').toLowerCase(),
      priority:    extractTag(b, 'priority'),
    });
  }
  return urls;
}

async function runConcurrent(tasks, limit, fn) {
  const results = [];
  let i = 0;
  async function worker() {
    while (i < tasks.length) {
      const task = tasks[i++];
      await fn(task);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: 'url required' });

  const visited   = new Set();
  const allUrls   = [];
  const errors    = [];
  const processed = { count: 0, list: [] };

  async function processOne(rawUrl) {
    if (allUrls.length >= MAX_URLS) return;
    if (processed.count >= MAX_SITEMAPS) return;
    const url  = normUrl(rawUrl);
    const key  = normKey(url);
    if (visited.has(key)) return;
    visited.add(key);

    let text;
    try { text = await fetchUrl(url); }
    catch (e) { errors.push(`Fetch failed: ${url} — ${e.message}`); return; }

    const type = detectType(text, url);

    if (type === 'robots') {
      const children = parseRobots(text);
      for (const c of children) await processOne(c);

    } else if (type === 'index') {
      processed.count++;
      processed.list.push({ url, type: 'index' });
      const children = parseSitemapIndex(text);
      // fetch children concurrently
      const newChildren = children.filter(c => !visited.has(normKey(normUrl(c))));
      await runConcurrent(newChildren, CONCURRENCY, processOne);

    } else if (type === 'urlset') {
      processed.count++;
      processed.list.push({ url, type: 'urlset' });
      const urls = parseUrlset(text);
      const room = MAX_URLS - allUrls.length;
      allUrls.push(...urls.slice(0, room));

    } else {
      errors.push(`Unknown format: ${url}`);
    }
  }

  await processOne(url);

  let domain = url;
  try { domain = new URL(url).hostname.replace(/^www\./, ''); } catch {}

  return res.status(200).json({
    domain,
    inputUrl:          url,
    urls:              allUrls,
    sitemapsProcessed: processed.count,
    sitemapsList:      processed.list,
    totalUrls:         allUrls.length,
    capped:            allUrls.length >= MAX_URLS,
    errors,
  });
}
