import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, SlidersHorizontal, X, Check, Lock } from 'lucide-react';
import { useCookieConsent } from './CookieConsentContext';

let switchPolyfillRequested = false;

const CookieConsentBanner: React.FC = () => {
  const {
    preferences,
    hasMadeChoice,
    isPreferencesOpen,
    gpcEnabled,
    statusNotice,
    acceptAll,
    rejectAll,
    savePreferences,
    openPreferences,
    closePreferences,
  } = useCookieConsent();

  const titleId = useId();
  const externalMediaId = useId();
  const analyticsId = useId();
  const marketingId = useId();

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [draft, setDraft] = useState({
    externalMedia: preferences.externalMedia,
    analytics: preferences.analytics,
    marketing: preferences.marketing,
  });

  // Conditionally load input-switch-polyfill only when native <input switch> is unsupported
  useEffect(() => {
    if (
      !switchPolyfillRequested &&
      typeof HTMLInputElement !== 'undefined' &&
      !('switch' in HTMLInputElement.prototype)
    ) {
      switchPolyfillRequested = true;
      Promise.all([
        import('input-switch-polyfill/input-switch-polyfill.css'),
        import('input-switch-polyfill'),
      ]).catch(() => {
        switchPolyfillRequested = false;
      });
    }
  }, []);

  // Sync draft state and open/close the native top-layer <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isPreferencesOpen) {
      setDraft({
        externalMedia: preferences.externalMedia,
        analytics: preferences.analytics,
        marketing: preferences.marketing,
      });
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [
    isPreferencesOpen,
    preferences.analytics,
    preferences.externalMedia,
    preferences.marketing,
  ]);

  // Handle native dialog close events & light-dismiss fallback when closedby is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      closePreferences();
    };
    dialog.addEventListener('close', handleClose);

    if ('closedBy' in HTMLDialogElement.prototype) {
      return () => dialog.removeEventListener('close', handleClose);
    }

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [closePreferences]);

  const formattedUpdatedAt =
    preferences.updatedAt && !Number.isNaN(Date.parse(preferences.updatedAt))
      ? new Intl.DateTimeFormat('de-DE', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(new Date(preferences.updatedAt))
      : null;

  return (
    <>
      {/* Non-blocking Mobile-First First-Visit Banner */}
      {!hasMadeChoice && !isPreferencesOpen && (
        <aside
          aria-label="Cookie- und Datenschutzeinstellungen"
          className="fixed inset-x-0 bottom-0 sm:bottom-5 sm:right-5 sm:left-auto sm:max-w-md z-50 bg-white border-t sm:border border-brand-200 sm:rounded-2xl shadow-2xl px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6"
        >
          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center shrink-0">
              <ShieldCheck size={18} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-lg sm:text-xl text-brand-950 leading-snug">
                Privatsphäre &amp; Cookies
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mt-1">
                Wir speichern Ihre Datenschutzwahl in einem technisch notwendigen Sitzungscookie. Optionale Dienste (Google Maps, Statistik &amp; Marketing) aktivieren wir erst nach Ihrer Zustimmung.
              </p>
            </div>
          </div>

          {gpcEnabled && (
            <p className="text-[0.72rem] bg-accent-50 border border-accent-200 text-accent-900 rounded-lg px-3 py-2 mb-3">
              Global Privacy Control (GPC) erkannt – optionale Dienste bleiben standardmäßig deaktiviert.
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
            <button
              type="button"
              onClick={acceptAll}
              className="w-full min-h-[48px] bg-brand-900 hover:bg-brand-800 text-white font-semibold text-sm px-4 py-3 rounded-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
            >
              Alle akzeptieren
            </button>
            <button
              type="button"
              onClick={rejectAll}
              className="w-full min-h-[48px] bg-brand-50 hover:bg-brand-100 border border-brand-400 text-brand-950 font-semibold text-sm px-4 py-3 rounded-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
            >
              Nur notwendige
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <button
              type="button"
              onClick={openPreferences}
              className="inline-flex items-center gap-1.5 min-h-[40px] font-semibold text-brand-800 hover:text-brand-950 underline underline-offset-4 decoration-brand-300 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              Einstellungen anpassen
            </button>
            <div className="flex items-center gap-3 text-stone-500">
              <Link
                to="/datenschutz"
                className="hover:text-brand-900 underline underline-offset-4"
              >
                Datenschutz
              </Link>
              <Link
                to="/impressum"
                className="hover:text-brand-900 underline underline-offset-4"
              >
                Impressum
              </Link>
            </div>
          </div>
        </aside>
      )}

      {/* Native Top-Layer Preferences & Opt-Out <dialog> */}
      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as any)}
        aria-labelledby={titleId}
        className="consent-dialog shadow-2xl"
      >
        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6 border-b border-brand-200/80 bg-[#FBF9F8] shrink-0">
          <div>
            <span className="block text-[0.65rem] uppercase tracking-[0.2em] font-semibold text-brand-600 mb-0.5">
              DSGVO &amp; Sitzungsverwaltung
            </span>
            <h1
              id={titleId}
              className="font-display font-semibold text-xl sm:text-2xl text-brand-950 leading-tight"
            >
              Cookie- &amp; Sitzungseinstellungen
            </h1>
          </div>
          <button
            type="button"
            onClick={closePreferences}
            aria-label="Einstellungen schließen"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 rounded-full flex items-center justify-center text-stone-600 hover:text-brand-950 hover:bg-brand-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Category Controls */}
        <div className="overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
          <div className="rounded-xl bg-brand-50/80 border border-brand-200/70 px-4 py-3 text-xs text-stone-700 leading-relaxed space-y-1">
            <p>
              <strong className="text-brand-950">Aktueller Sitzungsstatus:</strong>{' '}
              {formattedUpdatedAt
                ? `Zuletzt gespeichert am ${formattedUpdatedAt}.`
                : 'Standardmäßig sind nur technisch notwendige Cookies aktiv.'}
            </p>
            {gpcEnabled && (
              <p className="text-accent-900 font-medium">
                Global Privacy Control (GPC) aktiv erkannt.
              </p>
            )}
          </div>

          {/* 1. Necessary */}
          <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4">
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <div className="flex items-center gap-2">
                <Lock size={15} className="text-brand-700 shrink-0" aria-hidden="true" />
                <span className="font-semibold text-sm text-brand-950">
                  Technisch notwendig
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[0.7rem] font-semibold px-2.5 py-1 rounded-full bg-brand-100 text-brand-900 border border-brand-200 shrink-0">
                Immer aktiv
              </span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Speichert Ihre Einwilligung und Opt-Out-Entscheidung im Cookie{' '}
              <code>sh_consent</code> (Laufzeit: 180 Tage, <code>SameSite=Lax</code>) sowie grundlegende Seitenfunktionen.
            </p>
          </div>

          {/* 2. External Media */}
          <div className="rounded-xl border border-brand-200/80 bg-white p-4">
            <div className="flex items-center justify-between gap-4 mb-1.5">
              <label
                htmlFor={externalMediaId}
                className="font-semibold text-sm text-brand-950 cursor-pointer"
              >
                Externe Medien (Google Maps)
              </label>
              <input
                id={externalMediaId}
                type="checkbox"
                {...({ switch: '' } as any)}
                checked={draft.externalMedia}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, externalMedia: e.target.checked }))
                }
                className="consent-switch"
              />
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Lädt auf der Kontaktseite die interaktive Google-Maps-Karte direkt ein. Ohne Zustimmung wird nur ein datenschutzfreundlicher Platzhalter angezeigt.
            </p>
          </div>

          {/* 3. Analytics */}
          <div className="rounded-xl border border-brand-200/80 bg-white p-4">
            <div className="flex items-center justify-between gap-4 mb-1.5">
              <label
                htmlFor={analyticsId}
                className="font-semibold text-sm text-brand-950 cursor-pointer"
              >
                Statistik &amp; Analyse
              </label>
              <input
                id={analyticsId}
                type="checkbox"
                {...({ switch: '' } as any)}
                checked={draft.analytics}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, analytics: e.target.checked }))
                }
                className="consent-switch"
              />
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Hilft uns, die Website anonymisiert zu verbessern. Bei Deaktivierung (Opt-Out) werden eventuell vorhandene Analyse-Cookies (z. B. <code>_ga</code>, <code>_gid</code>) aktiv gelöscht.
            </p>
          </div>

          {/* 4. Marketing */}
          <div className="rounded-xl border border-brand-200/80 bg-white p-4">
            <div className="flex items-center justify-between gap-4 mb-1.5">
              <label
                htmlFor={marketingId}
                className="font-semibold text-sm text-brand-950 cursor-pointer"
              >
                Marketing
              </label>
              <input
                id={marketingId}
                type="checkbox"
                {...({ switch: '' } as any)}
                checked={draft.marketing}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, marketing: e.target.checked }))
                }
                className="consent-switch"
              />
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Ermöglicht Reichweitenmessung (z. B. Meta Pixel). Bei Deaktivierung (Opt-Out) werden Marketing-Cookies (z. B. <code>_fbp</code>, <code>_fbc</code>) gelöscht und das Tracking widerrufen.
            </p>
          </div>

          <p className="text-xs text-stone-500 pt-1">
            Weitere Details finden Sie in unserer{' '}
            <Link
              to="/datenschutz"
              onClick={closePreferences}
              className="text-brand-800 underline underline-offset-4 hover:text-brand-950"
            >
              Datenschutzerklärung
            </Link>{' '}
            und im{' '}
            <Link
              to="/impressum"
              onClick={closePreferences}
              className="text-brand-800 underline underline-offset-4 hover:text-brand-950"
            >
              Impressum
            </Link>
            .
          </p>
        </div>

        {/* Sticky Mobile-First Action Footer */}
        <div className="px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4 border-t border-brand-200/80 bg-[#FBF9F8] shrink-0 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => savePreferences(draft)}
              className="w-full min-h-[48px] bg-brand-900 hover:bg-brand-800 text-white font-semibold text-sm px-4 py-3 rounded-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900"
            >
              Auswahl speichern
            </button>
            <button
              type="button"
              onClick={rejectAll}
              className="w-full min-h-[48px] bg-white hover:bg-brand-50 border border-brand-400 text-brand-950 font-semibold text-sm px-4 py-3 rounded-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
            >
              Alle ablehnen
            </button>
          </div>
          <button
            type="button"
            onClick={acceptAll}
            className="w-full min-h-[48px] bg-brand-100 hover:bg-brand-200 text-brand-950 font-semibold text-sm px-4 py-3 rounded-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800"
          >
            Alle akzeptieren
          </button>
        </div>
      </dialog>

      {/* Subtle Confirmation Toast */}
      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] bg-brand-950 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 pointer-events-none"
        >
          <Check size={16} className="text-accent-300 shrink-0" aria-hidden="true" />
          <span>{statusNotice}</span>
        </div>
      )}
    </>
  );
};

export default CookieConsentBanner;
