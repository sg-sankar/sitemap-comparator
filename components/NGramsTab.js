// components/NGramsTab.js
import { useMemo, useState } from 'react';
import { compareNGrams } from '../utils/ngramEngine';
import { downloadCSV } from '../utils/csvExporter';

const GRAM_SIZES = [1, 2, 3, 4, 5];
const FILTERS = ['all', 'shared', 'onlyA', 'onlyB'];

export default function NGramsTab({ siteA, siteB }) {
  const [gramN, setGramN] = useState(1);
  const [filter, setFilter] = useState('all');

  const rows = useMemo(
    () => compareNGrams(siteA.urls, siteB.urls, gramN, 50),
    [siteA.urls, siteB.urls, gramN]
  );

  const filtered = filter === 'all' ? rows : rows.filter(r => r.status === filter);

  function exportCSV() {
    downloadCSV(
      rows.map(r => ({
        ngram: r.gram,
        rank_site_a: r.rankA ?? '',
        count_site_a: r.countA,
        count_site_b: r.countB,
        rank_site_b: r.rankB ?? '',
        status: r.status,
      })),
      `ngrams-${gramN}gram-${siteA.domain}-vs-${siteB.domain}.csv`
    );
  }

  return (
    <div>
      <div className="legend mb-16">
        <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--green)' }} /> Shared by both</div>
        <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--colA)' }} /> Only in {siteA.domain}</div>
        <div className="legend-item"><span className="legend-dot" style={{ background: 'var(--colB)' }} /> Only in {siteB.domain}</div>
      </div>

      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="sub-tabs">
              {GRAM_SIZES.map(n => (
                <button key={n} className={`sub-tab ${gramN === n ? 'active' : ''}`} onClick={() => setGramN(n)}>
                  {n}-gram
                </button>
              ))}
            </div>
            <div className="filter-tabs">
              {FILTERS.map(f => (
                <button
                  key={f}
                  className={`filter-tab ${filter === f ? 'active' : ''}`}
                  style={filter === f && f === 'onlyA' ? { background: 'var(--colA)', borderColor: 'var(--colA)' }
                    : filter === f && f === 'onlyB' ? { background: 'var(--colB)', borderColor: 'var(--colB)', color: '#fff' }
                    : {}}
                  onClick={() => setFilter(f)}
                >
                  {f === 'all' ? `All (${rows.length})` :
                   f === 'shared' ? `Shared (${rows.filter(r => r.status === 'shared').length})` :
                   f === 'onlyA' ? `Only ${siteA.domain} (${rows.filter(r => r.status === 'onlyA').length})` :
                   `Only ${siteB.domain} (${rows.filter(r => r.status === 'onlyB').length})`}
                </button>
              ))}
            </div>
          </div>
          <button className="btn-download btn-download-ghost" onClick={exportCSV}>↓ Download CSV</button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}></th>
                <th>N-Gram</th>
                <th style={{ textAlign: 'center' }}>Rank in {siteA.domain}</th>
                <th style={{ textAlign: 'center' }}>Count ({siteA.domain})</th>
                <th style={{ textAlign: 'center' }}>Count ({siteB.domain})</th>
                <th style={{ textAlign: 'center' }}>Rank in {siteB.domain}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="empty-state">No n-grams found</td></tr>
              )}
              {filtered.map((row, i) => (
                <tr key={i} className={row.status}>
                  <td>
                    <span className={`status-dot ${row.status === 'shared' ? 'dot-shared' : row.status === 'onlyA' ? 'dot-only-a' : 'dot-only-b'}`} />
                  </td>
                  <td><span className="gram-text">{row.gram}</span></td>
                  <td style={{ textAlign: 'center' }}>
                    {row.rankA
                      ? <span className="rank-badge rank-a">#{row.rankA}</span>
                      : <span className="rank-badge rank-none">—</span>}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="count-val count-a">{row.countA > 0 ? row.countA.toLocaleString() : '—'}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="count-val count-b">{row.countB > 0 ? row.countB.toLocaleString() : '—'}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {row.rankB
                      ? <span className="rank-badge rank-b">#{row.rankB}</span>
                      : <span className="rank-badge rank-none">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
