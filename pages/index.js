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

const SANKAR_IMG = "data:image/png;base64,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";
const LINKEDIN   = "https://www.linkedin.com/in/sankar-gurumurthy-a1044a136/";
const GITHUB     = "https://github.com/sg-sankar";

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

function BrandChip() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto', marginRight: 12 }}>
      <img
        src={SANKAR_IMG}
        alt="Sankar"
        style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }}
      />
      <div style={{ lineHeight: 1.2 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', fontFamily: 'Outfit, sans-serif' }}>Sankar G</div>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)' }}>SEO · AI · ML · Data Science</div>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <img
        src={SANKAR_IMG}
        alt="Sankar"
        style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.3)' }}
      />
      <div style={{ lineHeight: 1.4 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', fontFamily: 'Outfit, sans-serif' }}>
          Built by Sankar G
        </div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)' }}>
          SEO &nbsp;·&nbsp; AI &nbsp;·&nbsp; ML &nbsp;·&nbsp; Data Science
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12, marginLeft: 8 }}>
        <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="footer-link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
          LinkedIn
        </a>
        <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="footer-link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
          GitHub
        </a>
      </div>
      <div style={{ marginLeft: 'auto', fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>
        Free · Open Source · v1.0
      </div>
    </footer>
  );
}

export default function Home() {
  const [state, setState] = useState('input');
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
        <title>Sitemap Comparator — SEO Competitive Intelligence by Sankar G</title>
        <meta name="description" content="Free sitemap comparison tool for SEO competitive analysis. Built by Sankar G." />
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
        <BrandChip />
        <div className="header-version">v1.0</div>
      </header>

      <main className="main">
        {isInput && (
          <>
            <div className="input-hero">
              <h1>Sitemap SEO Comparator</h1>
              <p>Compare two websites' sitemap data — URLs, N-Grams, Directories, Freshness &amp; Signals</p>
            </div>
            {error && <div className="error-banner">⚠️ {error}</div>}
            <div className="input-grid">
              <div className="site-card">
                <div className="site-card-label"><span className="site-dot dot-a" />Site A</div>
                <input className="input-field" placeholder="https://example.com/sitemap.xml" value={urlA}
                  onChange={e => setUrlA(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCompare()} />
                <div className="input-hint">Accepts: sitemap.xml, sitemap index, robots.txt (recursive)</div>
              </div>
              <div className="site-card">
                <div className="site-card-label"><span className="site-dot dot-b" />Site B</div>
                <input className="input-field" placeholder="https://competitor.com/sitemap.xml" value={urlB}
                  onChange={e => setUrlB(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCompare()} />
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

        {isLoading && (
          <div className="loading-wrap">
            <h2>Analysing Sitemaps...</h2>
            <ProgressItem label={urlA} progress={progA} done={!loadingA} fillClass="fill-a" />
            <ProgressItem label={urlB} progress={progB} done={!loadingB} fillClass="fill-b" />
            <p style={{ marginTop: 24, fontSize: 13, color: 'var(--subtext)', textAlign: 'center' }}>
              Fetching and recursively parsing sitemaps… large sites may take up to 30s.
            </p>
          </div>
        )}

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
              <button onClick={handleReset}
                style={{ marginLeft: 'auto', fontSize: 12, color: '#1565c0', background: 'none', border: '1px solid #90caf9', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontFamily: 'DM Sans' }}>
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

      <Footer />
    </>
  );
}

function ProgressItem({ label, progress, done, fillClass }) {
  return (
    <div className="progress-item">
      <div className="progress-label">
        <strong style={{ maxWidth: '70%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</strong>
        <span>{done ? '✅ Done' : `${progress}%`}</span>
      </div>
      <div className="progress-track">
        <div className={`progress-fill ${fillClass}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
