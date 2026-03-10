// utils/freshnessUtils.js

export const BUCKETS = [
  { label: 'Last 7 days',       maxDays: 7,        color: '#22c55e' },
  { label: '8–30 days',         maxDays: 30,       color: '#16a34a' },
  { label: '31–90 days',        maxDays: 90,       color: '#4ade80' },
  { label: '91–180 days',       maxDays: 180,      color: '#fbbf24' },
  { label: '181 days – 1 year', maxDays: 365,      color: '#f59e0b' },
  { label: '1–2 years',         maxDays: 730,      color: '#ef4444' },
  { label: '2+ years',          maxDays: Infinity, color: '#991b1b' },
  { label: 'No date',           maxDays: -1,       color: '#94a3b8' },
];

export function bucketize(urls) {
  const now = Date.now();
  const counts = BUCKETS.map(b => ({ ...b, count: 0 }));

  for (const { lastmod } of urls) {
    if (!lastmod) { counts[7].count++; continue; }
    try {
      const daysAgo = (now - new Date(lastmod).getTime()) / 86400000;
      if (isNaN(daysAgo)) { counts[7].count++; continue; }
      let placed = false;
      for (let i = 0; i < 7; i++) {
        if (daysAgo <= counts[i].maxDays) { counts[i].count++; placed = true; break; }
      }
      if (!placed) counts[6].count++;
    } catch { counts[7].count++; }
  }
  return counts;
}
