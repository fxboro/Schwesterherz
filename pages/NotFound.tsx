import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Home, Sparkles, Gift, Phone } from 'lucide-react';
import Section from '../components/Section';
import SEO from '../components/SEO';

const NotFound: React.FC = () => {
  return (
    <>
      <SEO
        title="Seite nicht gefunden"
        description="Die angeforderte Seite existiert leider nicht."
        noIndex
      />
      <Section bg="light" className="min-h-[60vh] flex items-center">
        <div className="max-w-2xl mx-auto text-center py-8 sm:py-12">
          <span className="inline-block text-[0.7rem] uppercase tracking-[0.22em] font-semibold text-brand-600 mb-3">
            404 · Seite nicht gefunden
          </span>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold text-brand-900 mb-4 text-balance">
            Diese Seite haben wir leider nicht gefunden
          </h1>
          <p className="text-stone-600 text-base sm:text-lg mb-8 leading-relaxed text-pretty">
            Möglicherweise wurde die Adresse geändert oder ist nicht mehr aktuell. Finden Sie hier schnell zurück zu unseren Angeboten:
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mb-10">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 bg-brand-900 hover:bg-brand-800 text-white font-semibold px-7 py-3.5 min-h-[48px] rounded-full shadow-md transition-colors"
            >
              <Home size={18} aria-hidden="true" />
              Zur Startseite
            </Link>
            <Link
              to="/leistungen"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-brand-50 text-brand-900 border border-brand-300 font-semibold px-7 py-3.5 min-h-[48px] rounded-full transition-colors"
            >
              <Sparkles size={18} aria-hidden="true" />
              Unsere Leistungen
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <nav
            aria-label="Weitere hilfreiche Seiten"
            className="flex flex-wrap justify-center gap-6 text-sm font-medium text-brand-800"
          >
            <Link
              to="/gutscheine"
              className="inline-flex items-center gap-1.5 hover:text-brand-950 underline underline-offset-4 decoration-brand-300"
            >
              <Gift size={15} aria-hidden="true" />
              Geschenkgutscheine
            </Link>
            <Link
              to="/kontakt"
              className="inline-flex items-center gap-1.5 hover:text-brand-950 underline underline-offset-4 decoration-brand-300"
            >
              <Phone size={15} aria-hidden="true" />
              Kontakt &amp; Termin
            </Link>
          </nav>
        </div>
      </Section>
    </>
  );
};

export default NotFound;
