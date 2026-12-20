import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import Home from './pages/Home';
import { CookieConsentProvider, useCookieConsent } from './components/CookieConsentContext';
import CookieConsentBanner from './components/CookieConsentBanner';

const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Prices = lazy(() => import('./pages/Prices'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Contact = lazy(() => import('./pages/Contact'));
const Datenschutz = lazy(() => import('./pages/Datenschutz'));
const Impressum = lazy(() => import('./pages/Impressum'));
const Gallery = lazy(() => import('./pages/Gallery'));
const KundenErfassungsbogen = lazy(() => import('./pages/KundenErfassungsbogen'));
const Vouchers = lazy(() => import('./pages/Vouchers'));
const NotFound = lazy(() => import('./pages/NotFound'));

const RouteFallback: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center bg-[#FBF9F8]" role="status" aria-live="polite">
    <span className="text-sm font-medium text-brand-700 tracking-wide">Wird geladen…</span>
  </div>
);

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    fbq?: (...args: any[]) => void;
  }
}

const PageTracker: React.FC = () => {
  const location = useLocation();
  const { preferences } = useCookieConsent();

  useEffect(() => {
    // Track Google Analytics Pageview only with explicit analytics consent
    if (preferences.analytics && typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: location.pathname + location.search,
      });
    }

    // Track Facebook Pixel Pageview only with explicit marketing consent
    if (preferences.marketing && typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
    }
  }, [location, preferences.analytics, preferences.marketing]);

  return null;
};

const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <CookieConsentProvider>
        <BrowserRouter>
          <PageTracker />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="ueber-uns" element={<About />} />
                <Route path="leistungen" element={<Services />} />
                <Route path="pakete" element={<Prices />} />
                <Route path="preise" element={<Navigate to="/pakete" replace />} />
                <Route path="gutscheine" element={<Vouchers />} />
                <Route path="faq" element={<FAQ />} />
                <Route path="kontakt" element={<Contact />} />
                <Route path="datenschutz" element={<Datenschutz />} />
                <Route path="impressum" element={<Impressum />} />
                <Route path="galerie" element={<Gallery />} />
                <Route path="kunden-erfassungsbogen" element={<KundenErfassungsbogen />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
          <CookieConsentBanner />
        </BrowserRouter>
      </CookieConsentProvider>
    </MotionConfig>
  );
};

export default App;