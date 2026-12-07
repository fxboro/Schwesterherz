import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Prices from './pages/Prices';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import Datenschutz from './pages/Datenschutz';
import Impressum from './pages/Impressum';
import Gallery from './pages/Gallery';
import KundenErfassungsbogen from './pages/KundenErfassungsbogen';
import Vouchers from './pages/Vouchers';
import NotFound from './pages/NotFound';
import { CookieConsentProvider, useCookieConsent } from './components/CookieConsentContext';
import CookieConsentBanner from './components/CookieConsentBanner';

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
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="ueber-uns" element={<About />} />
              <Route path="leistungen" element={<Services />} />
              <Route path="preise" element={<Prices />} />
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
          <CookieConsentBanner />
        </BrowserRouter>
      </CookieConsentProvider>
    </MotionConfig>
  );
};

export default App;