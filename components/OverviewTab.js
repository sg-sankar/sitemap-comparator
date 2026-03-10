// components/OverviewTab.js
import { downloadCSV } from '../utils/csvExporter';

export default function OverviewTab({ siteA, siteB }) {
  const errorsA = siteA.errors || [];
  const errorsB = siteB.errors || [];

  function exportErrors() {
    const rows = [
      ...errorsA.map(e => ({ site: siteA.domain, error: e })),
      ...errorsB.map(e => ({ site: siteB.domain, error: e })),
    ];
    downloadCSV(rows, 'sitemap-errors.csv');
  }

  return (
    <div>
      {(siteA.capped || siteB.capped) && (
        <div className="capped-warning">
          ⚠️ One or more sites hit the 500,000 URL cap. Results may be incomplete.
        </div>
      )}

      <div className="stats-grid">
        <StatCard label="Total URLs" valA={siteA.totalUrls?.toLocaleString()} valB={siteB.totalUrls?.toLocaleString()} domA={siteA.domain} domB={siteB.domain} accent="#3b82f6" />
        <StatCard label="Sitemaps Processed" valA={siteA.sitemapsProcessed} valB={siteB.sitemapsProcessed} domA={siteA.domain} domB={siteB.domain} accent="#22c55e" />
        <StatCard label="Errors" valA={errorsA.length} valB={errorsB.length} domA={siteA.domain} domB={siteB.domain} accent="#ef4444" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <SitePanel site={siteA} color="var(--colA)" />
        <SitePanel site={siteB} color="var(--colB)" />
      </div>

      {(errorsA.length > 0 || errorsB.length > 0) && (
        <div className="card mt-24">
          <div className="card-header">
            <span className="card-title">⚠️ Errors &amp; Warnings</span>
            <button className="btn-download btn-download-ghost" onClick={exportErrors}>
              ↓ CSV
            </button>
          </div>
          <div className="card-body">
            {errorsA.map((e, i) => (
              <div key={i} className="error-banner" style={{ marginBottom: 4 }}>
                <strong>{siteA.domain}:</strong> {e}
              </div>
            ))}
            {errorsB.map((e, i) => (
              <div key={i} className="error-banner" style={{ marginBottom: 4 }}>
                <strong>{siteB.domain}:</strong> {e}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, valA, valB, domA, domB, accent }) {
  return (
    <div className="stat-card" style={{ borderTopColor: accent }}>
      <div className="stat-label">{label}</div>
      <div className="stat-pair">
        <div>
          <div className="stat-val" style={{ color: '#3b82f6' }}>{valA ?? '—'}</div>
          <div className="stat-site">{domA}</div>
        </div>
        <div>
          <div className="stat-val" style={{ color: '#f59e0b' }}>{valB ?? '—'}</div>
          <div className="stat-site">{domB}</div>
        </div>
      </div>
    </div>
  );
}

function SitePanel({ site, color }) {
  return (
    <div className="card">
      <div className="card-header" style={{ borderBottom: `3px solid ${color}` }}>
        <span className="card-title" style={{ color }}>{site.domain}</span>
        <span style={{ fontSize: 12, color: 'var(--subtext)' }}>{site.inputUrl}</span>
      </div>
      <div className="card-body">
        <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
          <tbody>
            <Row label="Total URLs" val={site.totalUrls?.toLocaleString()} />
            <Row label="Sitemaps processed" val={site.sitemapsProcessed} />
            <Row label="Errors" val={site.errors?.length || 0} />
            <Row label="URL cap reached" val={site.capped ? '⚠️ Yes' : '✅ No'} />
          </tbody>
        </table>
        {site.sitemapsList?.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--subtext)', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 8 }}>
              Sitemaps found
            </div>
            <div style={{ maxHeight: 160, overflowY: 'auto' }}>
              {site.sitemapsList.map((s, i) => (
                <div key={i} style={{ fontSize: 11, color: 'var(--subtext)', padding: '3px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: 8 }}>
                  <span style={{ background: s.type === 'index' ? '#dbeafe' : '#f0fdf4', color: s.type === 'index' ? '#1d4ed8' : '#16a34a', padding: '1px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                    {s.type}
                  </span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.url}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, val }) {
  return (
    <tr>
      <td style={{ padding: '7px 0', color: 'var(--subtext)', borderBottom: '1px solid var(--border)', paddingRight: 16 }}>{label}</td>
      <td style={{ padding: '7px 0', fontWeight: 700, borderBottom: '1px solid var(--border)' }}>{val}</td>
    </tr>
  );
}
