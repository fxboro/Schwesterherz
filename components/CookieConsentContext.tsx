import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  CONSENT_VERSION,
  ConsentCategory,
  ConsentPreferences,
  DEFAULT_CONSENT,
  applyConsentSignals,
  isGlobalPrivacyControlEnabled,
  readConsentCookie,
  writeConsentCookie,
} from '../utils/cookieConsent';

interface CookieConsentContextValue {
  preferences: ConsentPreferences;
  hasMadeChoice: boolean;
  isPreferencesOpen: boolean;
  gpcEnabled: boolean;
  statusNotice: string | null;
  acceptAll: () => void;
  rejectAll: () => void;
  savePreferences: (selection: Pick<ConsentPreferences, ConsentCategory>) => void;
  setCategoryConsent: (category: ConsentCategory, value: boolean) => void;
  openPreferences: () => void;
  closePreferences: () => void;
}

const CHANNEL_NAME = 'sh_consent_sync';

const CookieConsentContext = createContext<CookieConsentContextValue | undefined>(
  undefined
);

export const CookieConsentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [gpcEnabled] = useState<boolean>(() => isGlobalPrivacyControlEnabled());
  const [initialCookie] = useState<ConsentPreferences | null>(() =>
    readConsentCookie()
  );

  const [preferences, setPreferences] = useState<ConsentPreferences>(
    () => initialCookie ?? DEFAULT_CONSENT
  );
  const [hasMadeChoice, setHasMadeChoice] = useState<boolean>(
    () => initialCookie !== null
  );
  const [isPreferencesOpen, setIsPreferencesOpen] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((message: string) => {
    setStatusNotice(message);
    if (typeof window !== 'undefined') {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setStatusNotice(null);
        noticeTimerRef.current = null;
      }, 3200);
    }
  }, []);

  useEffect(() => {
    if (initialCookie) {
      applyConsentSignals(initialCookie);
    }
  }, [initialCookie]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;

    channel.onmessage = (event: MessageEvent<{ preferences?: ConsentPreferences }>) => {
      const incoming = event.data?.preferences;
      if (incoming && incoming.version === CONSENT_VERSION) {
        setPreferences(incoming);
        setHasMadeChoice(true);
        applyConsentSignals(incoming);
      }
    };

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const persistConsent = useCallback(
    (
      selection: Pick<ConsentPreferences, ConsentCategory>,
      noticeMessage: string
    ) => {
      const next: ConsentPreferences = {
        version: CONSENT_VERSION,
        necessary: true,
        analytics: selection.analytics,
        marketing: selection.marketing,
        externalMedia: selection.externalMedia,
        updatedAt: new Date().toISOString(),
      };

      writeConsentCookie(next);
      applyConsentSignals(next);
      setPreferences(next);
      setHasMadeChoice(true);
      setIsPreferencesOpen(false);
      channelRef.current?.postMessage({ preferences: next });
      showNotice(noticeMessage);
    },
    [showNotice]
  );

  const acceptAll = useCallback(() => {
    persistConsent(
      { analytics: true, marketing: true, externalMedia: true },
      'Alle Cookie-Kategorien aktiviert.'
    );
  }, [persistConsent]);

  const rejectAll = useCallback(() => {
    persistConsent(
      { analytics: false, marketing: false, externalMedia: false },
      'Opt-Out aktiv: Nur technisch notwendige Cookies gespeichert.'
    );
  }, [persistConsent]);

  const savePreferences = useCallback(
    (selection: Pick<ConsentPreferences, ConsentCategory>) => {
      persistConsent(selection, 'Ihre Datenschutzeinstellungen wurden gespeichert.');
    },
    [persistConsent]
  );

  const setCategoryConsent = useCallback(
    (category: ConsentCategory, value: boolean) => {
      const nextSelection: Pick<ConsentPreferences, ConsentCategory> = {
        analytics: category === 'analytics' ? value : preferences.analytics,
        marketing: category === 'marketing' ? value : preferences.marketing,
        externalMedia:
          category === 'externalMedia' ? value : preferences.externalMedia,
      };
      const labelMap: Record<ConsentCategory, string> = {
        analytics: 'Statistik & Analyse',
        marketing: 'Marketing',
        externalMedia: 'Externe Medien (Google Maps)',
      };
      persistConsent(
        nextSelection,
        value
          ? `${labelMap[category]} aktiviert.`
          : `${labelMap[category]} deaktiviert.`
      );
    },
    [persistConsent, preferences.analytics, preferences.externalMedia, preferences.marketing]
  );

  const openPreferences = useCallback(() => {
    setIsPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setIsPreferencesOpen(false);
  }, []);

  return (
    <CookieConsentContext.Provider
      value={{
        preferences,
        hasMadeChoice,
        isPreferencesOpen,
        gpcEnabled,
        statusNotice,
        acceptAll,
        rejectAll,
        savePreferences,
        setCategoryConsent,
        openPreferences,
        closePreferences,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
};

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error('useCookieConsent must be used within CookieConsentProvider');
  }
  return ctx;
}
