// utils/directoryUtils.js

export function buildDirMap(urls) {
  const counts = new Map();
  for (const { loc } of urls) {
    try {
      const parts = new URL(loc).pathname.split('/').filter(Boolean);
      for (let d = 1; d <= parts.length; d++) {
        const path = '/' + parts.slice(0, d).join('/') + '/';
        counts.set(path, (counts.get(path) || 0) + 1);
      }
    } catch {}
  }
  return counts;
}

export function getDirsAtDepth(dirMap, depth) {
  const out = [];
  for (const [path, count] of dirMap.entries()) {
    const d = path.replace(/^\/|\/$/g, '').split('/').length;
    if (d === depth) out.push({ path, count, depth });
  }
  return out.sort((a, b) => b.count - a.count);
}

export function getAllDirs(dirMap) {
  return [...dirMap.entries()]
    .map(([path, count]) => ({
      path,
      count,
      depth: path.replace(/^\/|\/$/g, '').split('/').length,
    }))
    .sort((a, b) => a.path.localeCompare(b.path));
}
