import { useEffect } from 'react';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import ServicePage from './pages/ServicePage';
import { UiProvider } from './ui';

function ScrollToTop() {
  const { pathname, state } = useLocation();
  useEffect(() => {
    if ((state as { scrollTo?: string } | null)?.scrollTo) return;
    window.scrollTo(0, 0);
  }, [pathname, state]);
  return null;
}

function NotFound() {
  return (
    <main>
      <section className="d-hero">
        <div id="glow"></div>
        <div id="cross"><i>+</i></div>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <div className="d-eyebrow">The Flash Marketing</div>
          <h1 className="d-headline"><span className="d-l1">PAGE NOT</span><span className="d-l2">FOUND</span></h1>
          <p className="d-cap">That page doesn&rsquo;t exist. Head back home.</p>
          <p style={{ marginTop: 36 }}>
            <Link className="pill solid" to="/">Return to Home →</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <UiProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/event-management" element={<ServicePage slug="event-management" />} />
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </UiProvider>
    </HashRouter>
  );
}
