// components/DirectoriesTab.js
import { useMemo, useState } from 'react';
import { buildDirMap, getDirsAtDepth, getAllDirs } from '../utils/directoryUtils';
import { downloadCSV } from '../utils/csvExporter';

const DEPTHS = [1, 2, 3, 'all'];

export default function DirectoriesTab({ siteA, siteB }) {
  const [depth, setDepth] = useState(1);

  const { mapA, mapB, totalA, totalB } = useMemo(() => ({
    mapA: buildDirMap(siteA.urls),
    mapB: buildDirMap(siteB.urls),
    totalA: siteA.totalUrls,
    totalB: siteB.totalUrls,
  }), [siteA, siteB]);

  const dirsA = useMemo(() =>
    depth === 'all' ? getAllDirs(mapA) : getDirsAtDepth(mapA, depth),
    [mapA, depth]
  );
  const dirsB = useMemo(() =>
    depth === 'all' ? getAllDirs(mapB) : getDirsAtDepth(mapB, depth),
    [mapB, depth]
  );

  const setB = useMemo(() => new Set(dirsB.map(d => d.path)), [dirsB]);
  const setA = useMemo(() => new Set(dirsA.map(d => d.path)), [dirsA]);

  function exportCSV() {
    const allPaths = new Set([...dirsA.map(d => d.path), ...dirsB.map(d => d.path)]);
    const mapAcount = Object.fromEntries(dirsA.map(d => [d.path, d.count]));
    const mapBcount = Object.fromEntries(dirsB.map(d => [d.path, d.count]));
    downloadCSV(
      [...allPaths].sort().map(path => ({
        path,
        count_a: mapAcount[path] ?? 0,
        count_b: mapBcount[path] ?? 0,
        status: (mapAcount[path] && mapBcount[path]) ? 'shared' : mapAcount[path] ? 'only_a' : 'only_b',
      })),
      `directories-depth${depth}-${siteA.domain}-vs-${siteB.domain}.csv`
    );
  }

  return (
    <div>
      <div className="flex-between">
        <div className="sub-tabs">
          {DEPTHS.map(d => (
            <button key={d} className={`sub-tab ${depth === d ? 'active' : ''}`} onClick={() => setDepth(d)}>
              {d === 'all' ? 'All' : `Depth ${d}`}
            </button>
          ))}
        </div>
        <button className="btn-download btn-download-ghost" onClick={exportCSV}>↓ Download CSV</button>
      </div>

      <div className="dir-compare-grid">
        <DirPanel
          title={siteA.domain}
          dirs={dirsA}
          total={totalA}
          color="var(--colA)"
          sharedSet={setB}
          depthMode={depth === 'all'}
        />
        <DirPanel
          title={siteB.domain}
          dirs={dirsB}
          total={totalB}
          color="var(--colB)"
          sharedSet={setA}
          depthMode={depth === 'all'}
        />
      </div>
    </div>
  );
}

function DirPanel({ title, dirs, total, color, sharedSet, depthMode }) {
  const maxCount = dirs[0]?.count || 1;
  const show = dirs.slice(0, depthMode ? 200 : 50);

  return (
    <div className="card">
      <div className="card-header" style={{ borderBottom: `3px solid ${color}` }}>
        <span className="card-title" style={{ color }}>{title}</span>
        <span style={{ fontSize: 12, color: 'var(--subtext)' }}>{dirs.length} dirs</span>
      </div>
      <div className="card-body" style={{ maxHeight: 520, overflowY: 'auto', padding: 16 }}>
        {show.length === 0 && <div className="empty-state">No directories found</div>}
        {show.map((dir, i) => {
          const pct = total > 0 ? ((dir.count / total) * 100).toFixed(1) : 0;
          const barW = maxCount > 0 ? (dir.count / maxCount * 100) : 0;
          const isShared = sharedSet.has(dir.path);
          const indent = depthMode ? Math.max(0, (dir.depth - 1)) * 14 : 0;

          return (
            <div key={i} className="dir-item" style={{ paddingLeft: indent }}>
              {depthMode && (
                <span style={{ fontSize: 10, color: isShared ? 'var(--green)' : 'var(--red)', marginRight: 2 }}>
                  {dir.depth > 1 ? '└' : ''}
                </span>
              )}
              <span className={`shared-indicator`} style={{ background: isShared ? 'var(--green)' : '#e2e8f0' }} />
              <span className="dir-path" title={dir.path}>{dir.path}</span>
              <div className="dir-bar-wrap">
                <div className="bar-track" style={{ height: 8 }}>
                  <div className="bar-fill" style={{ width: `${barW}%`, background: color }} />
                </div>
              </div>
              <span className="dir-count">{dir.count.toLocaleString()} ({pct}%)</span>
            </div>
          );
        })}
        {dirs.length > show.length && (
          <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--subtext)', marginTop: 12 }}>
            +{(dirs.length - show.length).toLocaleString()} more — download CSV for full list
          </div>
        )}
      </div>
    </div>
  );
}
