export const CONSENT_VERSION = 1;
export const CONSENT_COOKIE_NAME = 'sh_consent';
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 Tage

export type ConsentCategory = 'analytics' | 'marketing' | 'externalMedia';

export interface ConsentPreferences {
  version: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  externalMedia: boolean;
  updatedAt: string;
}

export const DEFAULT_CONSENT: ConsentPreferences = {
  version: CONSENT_VERSION,
  necessary: true,
  analytics: false,
  marketing: false,
  externalMedia: false,
  updatedAt: '',
};

const ANALYTICS_COOKIE_EXACT = ['_ga', '_gid', '_gat'];
const MARKETING_COOKIE_EXACT = ['_fbp', '_fbc'];

export function isGlobalPrivacyControlEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl ===
    true
  );
}

export function readConsentCookie(cookieString?: string): ConsentPreferences | null {
  const source =
    cookieString !== undefined
      ? cookieString
      : typeof document !== 'undefined'
        ? document.cookie
        : '';

  if (!source) return null;

  const prefix = `${CONSENT_COOKIE_NAME}=`;
  const parts = source.split(';');
  let rawValue: string | null = null;

  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      rawValue = trimmed.slice(prefix.length);
      break;
    }
  }

  if (!rawValue) return null;

  try {
    const parsed = JSON.parse(decodeURIComponent(rawValue)) as Partial<ConsentPreferences>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== CONSENT_VERSION ||
      parsed.necessary !== true ||
      typeof parsed.analytics !== 'boolean' ||
      typeof parsed.marketing !== 'boolean' ||
      typeof parsed.externalMedia !== 'boolean' ||
      typeof parsed.updatedAt !== 'string'
    ) {
      return null;
    }

    return {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: parsed.analytics,
      marketing: parsed.marketing,
      externalMedia: parsed.externalMedia,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

export function serializeConsentCookie(
  prefs: ConsentPreferences,
  isHttps: boolean
): string {
  const encoded = encodeURIComponent(JSON.stringify(prefs));
  const attributes = [
    `${CONSENT_COOKIE_NAME}=${encoded}`,
    'Path=/',
    `Max-Age=${CONSENT_MAX_AGE_SECONDS}`,
    'SameSite=Lax',
  ];
  if (isHttps) {
    attributes.push('Secure');
  }
  return attributes.join('; ');
}

export function writeConsentCookie(prefs: ConsentPreferences): void {
  if (typeof document === 'undefined') return;
  const isHttps =
    typeof window !== 'undefined' && window.location?.protocol === 'https:';
  document.cookie = serializeConsentCookie(prefs, isHttps);
}

function expireCookie(name: string, hostname?: string): void {
  if (typeof document === 'undefined') return;
  const isHttps =
    typeof window !== 'undefined' && window.location?.protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';

  document.cookie = `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secureFlag}`;

  if (hostname && hostname.includes('.')) {
    const hostParts = hostname.split('.');
    document.cookie = `${name}=; Path=/; Domain=${hostname}; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secureFlag}`;
    document.cookie = `${name}=; Path=/; Domain=.${hostname}; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secureFlag}`;
    if (hostParts.length >= 2) {
      const rootDomain = hostParts.slice(-2).join('.');
      document.cookie = `${name}=; Path=/; Domain=.${rootDomain}; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secureFlag}`;
    }
  }
}

export function clearNonEssentialCookies(options: {
  clearAnalytics: boolean;
  clearMarketing: boolean;
}): void {
  if (typeof document === 'undefined') return;

  const existingNames = document.cookie
    .split(';')
    .map((entry) => entry.trim().split('=')[0])
    .filter(Boolean);

  const toExpire = new Set<string>();

  if (options.clearAnalytics) {
    for (const name of ANALYTICS_COOKIE_EXACT) {
      toExpire.add(name);
    }
    for (const name of existingNames) {
      if (name === '_ga' || name.startsWith('_ga_') || name.startsWith('_gat_')) {
        toExpire.add(name);
      }
    }
  }

  if (options.clearMarketing) {
    for (const name of MARKETING_COOKIE_EXACT) {
      toExpire.add(name);
    }
  }

  const hostname =
    typeof window !== 'undefined' ? window.location?.hostname : undefined;

  for (const cookieName of toExpire) {
    expireCookie(cookieName, hostname);
  }
}

export function applyConsentSignals(prefs: ConsentPreferences): void {
  clearNonEssentialCookies({
    clearAnalytics: !prefs.analytics,
    clearMarketing: !prefs.marketing,
  });

  if (typeof window === 'undefined') return;

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: prefs.analytics ? 'granted' : 'denied',
      ad_storage: prefs.marketing ? 'granted' : 'denied',
      ad_user_data: prefs.marketing ? 'granted' : 'denied',
      ad_personalization: prefs.marketing ? 'granted' : 'denied',
    });
  }

  if (typeof window.fbq === 'function') {
    window.fbq('consent', prefs.marketing ? 'grant' : 'revoke');
  }
}
