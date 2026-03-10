// pages/index.js
import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

const OverviewTab    = dynamic(() => import('../components/OverviewTab'),    { ssr: false });
const URLAnalysisTab = dynamic(() => import('../components/URLAnalysisTab'), { ssr: false });
const NGramsTab      = dynamic(() => import('../components/NGramsTab'),      { ssr: false });
const DirectoriesTab = dynamic(() => import('../components/DirectoriesTab'), { ssr: false });
const FreshnessTab   = dynamic(() => import('../components/FreshnessTab'),   { ssr: false });
const SignalsTab     = dynamic(() => import('../components/SignalsTab'),      { ssr: false });

const TABS = [
  { id: 'overview',   label: 'Overview'      },
  { id: 'urls',       label: 'URL Analysis'  },
  { id: 'ngrams',     label: 'N-Grams'       },
  { id: 'dirs',       label: 'Directories'   },
  { id: 'freshness',  label: 'Freshness'     },
  { id: 'signals',    label: 'Signals'       },
];

function useProgress(running) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (running) {
      setVal(0);
      ref.current = setInterval(() => {
        setVal(v => {
          if (v >= 88) { clearInterval(ref.current); return 88; }
          return v + Math.random() * 2.5;
        });
      }, 220);
    } else {
      clearInterval(ref.current);
      setVal(100);
    }
    return () => clearInterval(ref.current);
  }, [running]);
  return Math.round(val);
}

export default function Home() {
  const [state, setState] = useState('input'); // input | loading | results
  const [urlA, setUrlA] = useState('');
  const [urlB, setUrlB] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [siteA, setSiteA] = useState(null);
  const [siteB, setSiteB] = useState(null);
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [error, setError] = useState('');

  const progA = useProgress(loadingA);
  const progB = useProgress(loadingB);

  async function fetchSite(url, setLoading) {
    setLoading(true);
    try {
      const res = await fetch('/api/fetch-sitemap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unknown error');
      return data;
    } finally {
      setLoading(false);
    }
  }

  async function handleCompare() {
    setError('');
    if (!urlA.trim() || !urlB.trim()) { setError('Please enter both URLs'); return; }
    if (urlA.trim() === urlB.trim()) { setError('Please enter two different URLs'); return; }
    setState('loading');
    setLoadingA(true);
    setLoadingB(true);

    try {
      const [dataA, dataB] = await Promise.all([
        fetchSite(urlA.trim(), setLoadingA),
        fetchSite(urlB.trim(), setLoadingB),
      ]);
      setSiteA(dataA);
      setSiteB(dataB);
      setActiveTab('overview');
      setState('results');
    } catch (e) {
      setError(e.message || 'Failed to fetch sitemaps');
      setState('input');
    }
  }

  function handleReset() {
    setState('input');
    setSiteA(null);
    setSiteB(null);
    setError('');
  }

  const isInput   = state === 'input';
  const isLoading = state === 'loading';
  const isResults = state === 'results';

  return (
    <>
      <Head>
        <title>Sitemap Comparator — SEO Competitive Intelligence</title>
        <meta name="description" content="Compare two website sitemaps for SEO competitive analysis" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🗺️</text></svg>" />
      </Head>

      <header className="header">
        <div className="header-brand">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
            <line x1="9" y1="3" x2="9" y2="18" />
            <line x1="15" y1="6" x2="15" y2="21" />
          </svg>
          Sitemap Comparator
        </div>

        {isResults && (
          <nav className="header-tabs">
            {TABS.map(t => (
              <button
                key={t.id}
                className={`htab ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>
        )}

        <div className="header-version">v1.0</div>
      </header>

      <main className="main">

        {/* ── INPUT ───────────────────── */}
        {isInput && (
          <>
            <div className="input-hero">
              <h1>Sitemap SEO Comparator</h1>
              <p>Compare two websites' sitemap data — URLs, N-Grams, Directories, Freshness &amp; Signals</p>
            </div>

            {error && <div className="error-banner">⚠️ {error}</div>}

            <div className="input-grid">
              <div className="site-card">
                <div className="site-card-label">
                  <span className="site-dot dot-a" />
                  Site A
                </div>
                <input
                  className="input-field"
                  placeholder="https://example.com/sitemap.xml"
                  value={urlA}
                  onChange={e => setUrlA(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleCompare()}
                />
                <div className="input-hint">Accepts: sitemap.xml, sitemap index, robots.txt (recursive)</div>
              </div>
              <div className="site-card">
                <div className="site-card-label">
                  <span className="site-dot dot-b" />
                  Site B
                </div>
                <input
                  className="input-field"
                  placeholder="https://competitor.com/sitemap.xml"
                  value={urlB}
                  onChange={e => setUrlB(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleCompare()}
                />
                <div className="input-hint">Accepts: sitemap.xml, sitemap index, robots.txt (recursive)</div>
              </div>
            </div>

            <button className="btn-compare" onClick={handleCompare}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 3H5a2 2 0 0 0-2 2v4" /><path d="M15 3h4a2 2 0 0 1 2 2v4" />
                <path d="M9 21H5a2 2 0 0 1-2-2v-4" /><path d="M15 21h4a2 2 0 0 0 2-2v-4" />
                <line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              Compare Sitemaps
            </button>

            <div style={{ marginTop: 32, display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                ['URL Analysis', 'Find unique & shared URLs across both sites'],
                ['N-Gram Intelligence', 'Discover keyword gaps (1–5 gram analysis)'],
                ['Directory Trees', 'Compare site structure side by side'],
                ['Freshness & Signals', 'lastmod, changefreq, priority comparison'],
              ].map(([title, desc]) => (
                <div key={title} style={{ maxWidth: 220, textAlign: 'center' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue)', marginBottom: 4 }}>{title}</div>
                  <div style={{ fontSize: 12, color: 'var(--subtext)' }}>{desc}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── LOADING ─────────────────── */}
        {isLoading && (
          <div className="loading-wrap">
            <h2>Analysing Sitemaps...</h2>
            <ProgressItem
              label={urlA}
              progress={progA}
              done={!loadingA}
              fillClass="fill-a"
            />
            <ProgressItem
              label={urlB}
              progress={progB}
              done={!loadingB}
              fillClass="fill-b"
            />
            <p style={{ marginTop: 24, fontSize: 13, color: 'var(--subtext)', textAlign: 'center' }}>
              Fetching and recursively parsing sitemaps… large sites may take up to 30s.
            </p>
          </div>
        )}

        {/* ── RESULTS ─────────────────── */}
        {isResults && siteA && siteB && (
          <>
            <div className="banner">
              <div className="banner-item">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                <strong style={{ color: '#1565c0' }}>{siteA.domain}</strong>:&nbsp;
                {siteA.sitemapsProcessed} sitemaps · {siteA.totalUrls?.toLocaleString()} URLs
                {siteA.capped && ' ⚠️ capped'}
              </div>
              <div className="banner-sep" />
              <div className="banner-item">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                <strong style={{ color: '#92400e' }}>{siteB.domain}</strong>:&nbsp;
                {siteB.sitemapsProcessed} sitemaps · {siteB.totalUrls?.toLocaleString()} URLs
                {siteB.capped && ' ⚠️ capped'}
              </div>
              <button
                onClick={handleReset}
                style={{ marginLeft: 'auto', fontSize: 12, color: '#1565c0', background: 'none', border: '1px solid #90caf9', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontFamily: 'DM Sans' }}
              >
                ← New Comparison
              </button>
            </div>

            {activeTab === 'overview'  && <OverviewTab    siteA={siteA} siteB={siteB} />}
            {activeTab === 'urls'      && <URLAnalysisTab siteA={siteA} siteB={siteB} />}
            {activeTab === 'ngrams'    && <NGramsTab      siteA={siteA} siteB={siteB} />}
            {activeTab === 'dirs'      && <DirectoriesTab siteA={siteA} siteB={siteB} />}
            {activeTab === 'freshness' && <FreshnessTab   siteA={siteA} siteB={siteB} />}
            {activeTab === 'signals'   && <SignalsTab     siteA={siteA} siteB={siteB} />}
          </>
        )}
      </main>
    </>
  );
}

function ProgressItem({ label, progress, done, fillClass }) {
  return (
    <div className="progress-item">
      <div className="progress-label">
        <strong style={{ maxWidth: '70%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {label}
        </strong>
        <span>{done ? '✅ Done' : `${progress}%`}</span>
      </div>
      <div className="progress-track">
        <div className={`progress-fill ${fillClass}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
