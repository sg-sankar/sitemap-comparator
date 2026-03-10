// components/FreshnessTab.js
import { useMemo } from 'react';
import { bucketize } from '../utils/freshnessUtils';
import { downloadCSV } from '../utils/csvExporter';

export default function FreshnessTab({ siteA, siteB }) {
  const bucketsA = useMemo(() => bucketize(siteA.urls), [siteA.urls]);
  const bucketsB = useMemo(() => bucketize(siteB.urls), [siteB.urls]);

  const totalA = siteA.totalUrls || 1;
  const totalB = siteB.totalUrls || 1;
  const maxCount = Math.max(...bucketsA.map(b => b.count), ...bucketsB.map(b => b.count), 1);

  function exportCSV() {
    downloadCSV(
      bucketsA.map((b, i) => ({
        bucket: b.label,
        count_site_a: b.count,
        pct_site_a: ((b.count / totalA) * 100).toFixed(1) + '%',
        count_site_b: bucketsB[i].count,
        pct_site_b: ((bucketsB[i].count / totalB) * 100).toFixed(1) + '%',
      })),
      `freshness-${siteA.domain}-vs-${siteB.domain}.csv`
    );
  }

  const urlsWithDateA = siteA.urls.filter(u => u.lastmod).length;
  const urlsWithDateB = siteB.urls.filter(u => u.lastmod).length;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ background: '#eff6ff', borderRadius: 8, padding: '12px 16px', fontSize: 13 }}>
          <strong style={{ color: 'var(--colA)' }}>{siteA.domain}</strong>
          <div style={{ color: 'var(--subtext)', marginTop: 4 }}>
            {urlsWithDateA.toLocaleString()} of {totalA.toLocaleString()} URLs have lastmod date ({((urlsWithDateA/totalA)*100).toFixed(1)}%)
          </div>
        </div>
        <div style={{ background: '#fffbeb', borderRadius: 8, padding: '12px 16px', fontSize: 13 }}>
          <strong style={{ color: 'var(--colB)' }}>{siteB.domain}</strong>
          <div style={{ color: 'var(--subtext)', marginTop: 4 }}>
            {urlsWithDateB.toLocaleString()} of {totalB.toLocaleString()} URLs have lastmod date ({((urlsWithDateB/totalB)*100).toFixed(1)}%)
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Content Freshness Comparison</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="legend" style={{ marginBottom: 0 }}>
              <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--colA)' }} />{siteA.domain}</div>
              <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--colB)' }} />{siteB.domain}</div>
            </div>
            <button className="btn-download btn-download-ghost" onClick={exportCSV}>↓ CSV</button>
          </div>
        </div>
        <div className="card-body">
          {bucketsA.map((bA, i) => {
            const bB = bucketsB[i];
            const pctA = ((bA.count / totalA) * 100).toFixed(1);
            const pctB = ((bB.count / totalB) * 100).toFixed(1);
            const wA = (bA.count / maxCount * 100);
            const wB = (bB.count / maxCount * 100);
            return (
              <div key={i} className="bar-row">
                <div className="bar-row-label">{bA.label}</div>
                <div className="bar-set">
                  <div className="bar-line">
                    <div className="bar-site-label" style={{ background: 'var(--colA)' }} />
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${wA}%`, background: 'var(--colA)' }} />
                    </div>
                    <span className="bar-count">{bA.count.toLocaleString()} <span style={{ color: 'var(--subtext)' }}>({pctA}%)</span></span>
                  </div>
                  <div className="bar-line">
                    <div className="bar-site-label" style={{ background: 'var(--colB)' }} />
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${wB}%`, background: 'var(--colB)' }} />
                    </div>
                    <span className="bar-count">{bB.count.toLocaleString()} <span style={{ color: 'var(--subtext)' }}>({pctB}%)</span></span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="card mt-24">
        <div className="card-header"><span className="card-title">Freshness Table</span></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bucket</th>
                <th style={{ textAlign: 'center' }}>Count ({siteA.domain})</th>
                <th style={{ textAlign: 'center' }}>% of {siteA.domain}</th>
                <th style={{ textAlign: 'center' }}>Count ({siteB.domain})</th>
                <th style={{ textAlign: 'center' }}>% of {siteB.domain}</th>
              </tr>
            </thead>
            <tbody>
              {bucketsA.map((bA, i) => {
                const bB = bucketsB[i];
                return (
                  <tr key={i}>
                    <td style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: bA.color, display: 'inline-block' }} />
                      {bA.label}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--colA)' }}>{bA.count.toLocaleString()}</td>
                    <td style={{ textAlign: 'center' }}>{((bA.count / totalA) * 100).toFixed(1)}%</td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--colB)' }}>{bB.count.toLocaleString()}</td>
                    <td style={{ textAlign: 'center' }}>{((bB.count / totalB) * 100).toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
