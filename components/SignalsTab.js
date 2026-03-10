// components/SignalsTab.js
import { useMemo } from 'react';
import { downloadCSV } from '../utils/csvExporter';

const CF_ORDER = ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never', '(none)'];

function countField(urls, field) {
  const map = new Map();
  for (const u of urls) {
    const val = u[field]?.trim() || '(none)';
    map.set(val, (map.get(val) || 0) + 1);
  }
  return map;
}

function mergeMaps(mA, mB) {
  const all = new Set([...mA.keys(), ...mB.keys()]);
  return [...all].map(k => ({ key: k, countA: mA.get(k) || 0, countB: mB.get(k) || 0 }));
}

export default function SignalsTab({ siteA, siteB }) {
  const { cfRows, prRows } = useMemo(() => {
    const cfA = countField(siteA.urls, 'changefreq');
    const cfB = countField(siteB.urls, 'changefreq');
    const prA = countField(siteA.urls, 'priority');
    const prB = countField(siteB.urls, 'priority');

    const cfRows = mergeMaps(cfA, cfB).sort((a, b) => {
      const ia = CF_ORDER.indexOf(a.key);
      const ib = CF_ORDER.indexOf(b.key);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    const prRows = mergeMaps(prA, prB).sort((a, b) => {
      const fa = parseFloat(a.key) || 0;
      const fb = parseFloat(b.key) || 0;
      return fb - fa;
    });

    return { cfRows, prRows };
  }, [siteA.urls, siteB.urls]);

  const hasCfA = siteA.urls.some(u => u.changefreq);
  const hasCfB = siteB.urls.some(u => u.changefreq);
  const hasPrA = siteA.urls.some(u => u.priority);
  const hasPrB = siteB.urls.some(u => u.priority);

  function exportCSV() {
    downloadCSV([
      ...cfRows.map(r => ({ signal: 'changefreq', value: r.key, count_a: r.countA, count_b: r.countB })),
      ...prRows.map(r => ({ signal: 'priority', value: r.key, count_a: r.countA, count_b: r.countB })),
    ], `signals-${siteA.domain}-vs-${siteB.domain}.csv`);
  }

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <SignalStatus domain={siteA.domain} hasCf={hasCfA} hasPr={hasPrA} color="var(--colA)" bg="#eff6ff" />
        <SignalStatus domain={siteB.domain} hasCf={hasCfB} hasPr={hasPrB} color="var(--colB)" bg="#fffbeb" />
      </div>

      <div className="card mb-16">
        <div className="card-header">
          <span className="card-title">Change Frequency</span>
          <div className="legend" style={{ marginBottom: 0 }}>
            <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--colA)' }} />{siteA.domain}</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--colB)' }} />{siteB.domain}</div>
          </div>
        </div>
        <div className="card-body">
          <SignalChart rows={cfRows} totalA={siteA.totalUrls} totalB={siteB.totalUrls} />
        </div>
      </div>

      <div className="card mb-16">
        <div className="card-header">
          <span className="card-title">Priority</span>
          <div className="legend" style={{ marginBottom: 0 }}>
            <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--colA)' }} />{siteA.domain}</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--colB)' }} />{siteB.domain}</div>
          </div>
        </div>
        <div className="card-body">
          <SignalChart rows={prRows} totalA={siteA.totalUrls} totalB={siteB.totalUrls} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Full Signals Table</span>
          <button className="btn-download btn-download-ghost" onClick={exportCSV}>↓ Download CSV</button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Signal</th>
                <th>Value</th>
                <th style={{ textAlign: 'center' }}>Count ({siteA.domain})</th>
                <th style={{ textAlign: 'center' }}>% ({siteA.domain})</th>
                <th style={{ textAlign: 'center' }}>Count ({siteB.domain})</th>
                <th style={{ textAlign: 'center' }}>% ({siteB.domain})</th>
              </tr>
            </thead>
            <tbody>
              {cfRows.map((r, i) => (
                <TableRow key={`cf-${i}`} signal="changefreq" row={r} totalA={siteA.totalUrls} totalB={siteB.totalUrls} />
              ))}
              {prRows.map((r, i) => (
                <TableRow key={`pr-${i}`} signal="priority" row={r} totalA={siteA.totalUrls} totalB={siteB.totalUrls} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SignalChart({ rows, totalA, totalB }) {
  const maxCount = Math.max(...rows.map(r => Math.max(r.countA, r.countB)), 1);
  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} className="bar-row">
          <div className="bar-row-label">{r.key}</div>
          <div className="bar-set">
            <div className="bar-line">
              <div className="bar-site-label" style={{ background: 'var(--colA)' }} />
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(r.countA / maxCount) * 100}%`, background: 'var(--colA)' }} />
              </div>
              <span className="bar-count">
                {r.countA.toLocaleString()} <span style={{ color: 'var(--subtext)' }}>({((r.countA / (totalA || 1)) * 100).toFixed(1)}%)</span>
              </span>
            </div>
            <div className="bar-line">
              <div className="bar-site-label" style={{ background: 'var(--colB)' }} />
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(r.countB / maxCount) * 100}%`, background: 'var(--colB)' }} />
              </div>
              <span className="bar-count">
                {r.countB.toLocaleString()} <span style={{ color: 'var(--subtext)' }}>({((r.countB / (totalB || 1)) * 100).toFixed(1)}%)</span>
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function TableRow({ signal, row, totalA, totalB }) {
  return (
    <tr>
      <td style={{ color: 'var(--subtext)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>{signal}</td>
      <td style={{ fontWeight: 600 }}>{row.key}</td>
      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--colA)' }}>{row.countA.toLocaleString()}</td>
      <td style={{ textAlign: 'center' }}>{((row.countA / (totalA || 1)) * 100).toFixed(1)}%</td>
      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--colB)' }}>{row.countB.toLocaleString()}</td>
      <td style={{ textAlign: 'center' }}>{((row.countB / (totalB || 1)) * 100).toFixed(1)}%</td>
    </tr>
  );
}

function SignalStatus({ domain, hasCf, hasPr, color, bg }) {
  return (
    <div style={{ background: bg, borderRadius: 8, padding: '12px 16px', fontSize: 13 }}>
      <strong style={{ color }}>{domain}</strong>
      <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
        <span>{hasCf ? '✅' : '❌'} changefreq</span>
        <span>{hasPr ? '✅' : '❌'} priority</span>
      </div>
    </div>
  );
}
