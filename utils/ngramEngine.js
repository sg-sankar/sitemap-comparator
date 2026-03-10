// utils/ngramEngine.js

export function tokenizeUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    const pathTokens = u.pathname
      .toLowerCase()
      .split('/')
      .filter(Boolean)
      .flatMap(seg => seg.split(/[-_+]/).filter(t => t.length > 1 && !/^\d+$/.test(t)));

    const queryTokens = [];
    u.searchParams.forEach((val, key) => {
      key.split(/[-_]/).filter(t => t.length > 1).forEach(t => queryTokens.push(t.toLowerCase()));
      val.toLowerCase().split(/[-_\s+]/).filter(t => t.length > 1 && !/^\d+$/.test(t)).forEach(t => queryTokens.push(t));
    });

    return [...pathTokens, ...queryTokens];
  } catch {
    return [];
  }
}

export function buildNGrams(tokens, n) {
  const out = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    out.push(tokens.slice(i, i + n).join(' '));
  }
  return out;
}

export function computeFreq(urls, n, topK = 50) {
  const freq = new Map();
  for (const { loc } of urls) {
    for (const gram of buildNGrams(tokenizeUrl(loc), n)) {
      freq.set(gram, (freq.get(gram) || 0) + 1);
    }
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK)
    .map(([gram, count], i) => ({ gram, count, rank: i + 1 }));
}

export function compareNGrams(urlsA, urlsB, n, topK = 50) {
  const fA = computeFreq(urlsA, n, topK * 3);
  const fB = computeFreq(urlsB, n, topK * 3);

  const mapA = new Map(fA.map(r => [r.gram, r]));
  const mapB = new Map(fB.map(r => [r.gram, r]));

  const allGrams = new Set([...fA.map(r => r.gram), ...fB.map(r => r.gram)]);

  const rows = [];
  for (const gram of allGrams) {
    const a = mapA.get(gram);
    const b = mapB.get(gram);
    rows.push({
      gram,
      rankA:  a?.rank  ?? null,
      countA: a?.count ?? 0,
      rankB:  b?.rank  ?? null,
      countB: b?.count ?? 0,
      status: a && b ? 'shared' : a ? 'onlyA' : 'onlyB',
    });
  }

  return rows
    .sort((a, b) => {
      // Sort: shared first (by rankA), onlyA next, onlyB last
      if (a.status === 'shared' && b.status !== 'shared') return -1;
      if (b.status === 'shared' && a.status !== 'shared') return 1;
      if (a.rankA && b.rankA) return a.rankA - b.rankA;
      if (a.rankA) return -1;
      if (b.rankA) return 1;
      return (a.rankB ?? 999) - (b.rankB ?? 999);
    })
    .slice(0, topK);
}
