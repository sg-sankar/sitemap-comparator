// components/URLAnalysisTab.js
import { useMemo, useState } from 'react';
import { downloadCSV } from '../utils/csvExporter';

export default function URLAnalysisTab({ siteA, siteB }) {
  const [view, setView] = useState('shared'); // shared | onlyA | onlyB

  const { onlyA, onlyB, shared } = useMemo(() => {
    const setA = new Set(siteA.urls.map(u => u.loc));
    const setB = new Set(siteB.urls.map(u => u.loc));
    const onlyA  = siteA.urls.filter(u => !setB.has(u.loc));
    const onlyB  = siteB.urls.filter(u => !setA.has(u.loc));
    const shared = siteA.urls.filter(u => setB.has(u.loc));
    return { onlyA, onlyB, shared };
  }, [siteA, siteB]);

  const lists = { shared, onlyA, onlyB };
  const current = lists[view];

  function dl(key) {
    const data = lists[key].map(u => ({ url: u.loc }));
    downloadCSV(data, `urls-${key}-${siteA.domain}-vs-${siteB.domain}.csv`);
  }

  return (
    <div>
      <div className="url-summary-grid">
        <div className="url-stat url-stat-only-a">
          <div className="url-stat-num num-a">{onlyA.length.toLocaleString()}</div>
          <div className="url-stat-label">Only in {siteA.domain}</div>
          <button className="btn-download mt-16" style={{ margin: '12px auto 0', display: 'flex' }} onClick={() => dl('onlyA')}>↓ CSV</button>
        </div>
        <div className="url-stat url-stat-shared">
          <div className="url-stat-num num-shared">{shared.length.toLocaleString()}</div>
          <div className="url-stat-label">Shared by both sites</div>
          <button className="btn-download mt-16" style={{ margin: '12px auto 0', display: 'flex', background: 'var(--green-dark)' }} onClick={() => dl('shared')}>↓ CSV</button>
        </div>
        <div className="url-stat url-stat-only-b">
          <div className="url-stat-num num-b">{onlyB.length.toLocaleString()}</div>
          <div className="url-stat-label">Only in {siteB.domain}</div>
          <button className="btn-download mt-16" style={{ margin: '12px auto 0', display: 'flex', background: 'var(--colB)', color: '#fff', border: 'none' }} onClick={() => dl('onlyB')}>↓ CSV</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filter-tabs">
            <button className={`filter-tab ${view === 'shared' ? 'active' : ''}`} onClick={() => setView('shared')}>
              Shared ({shared.length.toLocaleString()})
            </button>
            <button className={`filter-tab ${view === 'onlyA' ? 'active' : ''}`} style={{ ...(view === 'onlyA' ? { background: 'var(--colA)', borderColor: 'var(--colA)' } : {}) }} onClick={() => setView('onlyA')}>
              Only {siteA.domain} ({onlyA.length.toLocaleString()})
            </button>
            <button className={`filter-tab ${view === 'onlyB' ? 'active' : ''}`} style={{ ...(view === 'onlyB' ? { background: 'var(--colB)', borderColor: 'var(--colB)', color: '#fff' } : {}) }} onClick={() => setView('onlyB')}>
              Only {siteB.domain} ({onlyB.length.toLocaleString()})
            </button>
          </div>
          <button className="btn-download btn-download-ghost" onClick={() => dl(view)}>↓ Download CSV</button>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <URLList urls={current.slice(0, 1000)} />
          {current.length > 1000 && (
            <div style={{ padding: '12px 20px', fontSize: 12, color: 'var(--subtext)', borderTop: '1px solid var(--border)' }}>
              Showing first 1,000 of {current.length.toLocaleString()} — download CSV for full list.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function URLList({ urls }) {
  if (!urls.length) return <div className="empty-state">No URLs in this category</div>;
  return (
    <div style={{ maxHeight: 480, overflowY: 'auto' }}>
      {urls.map((u, i) => (
        <div key={i} style={{ padding: '8px 20px', borderBottom: '1px solid var(--border)', fontSize: 12, fontFamily: 'monospace', color: 'var(--text)', wordBreak: 'break-all' }}>
          {u.loc}
        </div>
      ))}
    </div>
  );
}
