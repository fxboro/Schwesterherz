import { SERVICES, PRICES, FAQS, CONTACT_INFO, BOOKING_URL } from "../constants";

export const SITE_URL = "https://sh-pflegeoase.de";
export const SITE_NAME = "Schwesterherz";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/Foot_care_03.png`;
export const INSTAGRAM_URL = "https://www.instagram.com/schwesterherzfusspflege";
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

interface BreadcrumbItem {
  name: string;
  path: string;
}

function pageUrl(path: string): string {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": pageUrl(item.path),
    })),
  };
}

export function buildHomePageSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/#webpage`,
    "url": `${SITE_URL}/`,
    "name": "Schwesterherz | Fußpflege & Shazay Head Spa in Neunkirchen-Seelscheid",
    "description":
      "Professionelle Fußpflege nach medizinischer Art, Wellness-Fußpflege, Shazay Head Spa Ritual, Kosmetikbehandlungen und Waxing in Neunkirchen-Seelscheid.",
    "inLanguage": "de-DE",
    "isPartOf": { "@id": WEBSITE_ID },
    "about": { "@id": BUSINESS_ID },
    "primaryImageOfPage": {
      "@type": "ImageObject",
      "url": DEFAULT_OG_IMAGE,
      "width": 1024,
      "height": 1024,
    },
  };
}

export function buildAboutSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/ueber-uns#webpage`,
        "url": `${SITE_URL}/ueber-uns`,
        "name": "Über Uns | Schwesterherz",
        "description":
          "Lernen Sie Tresor, Nenette und Marina kennen – Ihre Expertinnen für Fußpflege, Kosmetologie und Wellness bei Schwesterherz in Neunkirchen-Seelscheid.",
        "inLanguage": "de-DE",
        "isPartOf": { "@id": WEBSITE_ID },
        "about": { "@id": BUSINESS_ID },
      },
      {
        "@type": "Person",
        "name": "Tresor",
        "jobTitle": "Inhaberin & zertifizierte Fachfusspflegerin",
        "worksFor": { "@id": BUSINESS_ID },
        "image": `${SITE_URL}/images/Tresor_profile.jpg`,
      },
      {
        "@type": "Person",
        "name": "Nenette",
        "jobTitle": "Inhaberin & zertifizierte Fachfusspflegerin",
        "worksFor": { "@id": BUSINESS_ID },
        "image": `${SITE_URL}/images/nenette_profile_1.jpg`,
      },
      {
        "@type": "Person",
        "name": "Marina Tomic",
        "jobTitle": "Fachwirtin für Kosmetologie & Wellness",
        "worksFor": { "@id": BUSINESS_ID },
        "image": `${SITE_URL}/images/Marina_profile.jpg`,
      },
      buildBreadcrumbSchema([
        { name: "Startseite", path: "/" },
        { name: "Über Uns", path: "/ueber-uns" },
      ]),
    ],
  };
}

export function buildServicesSchema(): Record<string, unknown> {
  const extraServices = [
    {
      name: "Kosmetik Behandlungen",
      description:
        "Exklusive Gesichtsbehandlungen wie Glow Relax, Beauty Balance, Timeless Beauty und Wellness-Extra.",
    },
    {
      name: "Männerkosmetik – Business Grooming",
      description:
        "Vitalisierende Gesichts- und Kopfhautpflege speziell für den modernen Mann.",
    },
    {
      name: "Waxing",
      description:
        "Sanfte Haarentfernung für Damen und Herren mit abschließender Entspannungsmassage.",
    },
    {
      name: "Mobile Fußpflege",
      description:
        "Flexible Fußpflege vor Ort (Anfahrtspauschale ab 10 km: 5 €, ab 20 km: 10 €).",
    },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/leistungen#webpage`,
        "url": `${SITE_URL}/leistungen`,
        "name": "Leistungen | Schwesterherz",
        "description":
          "Professionelle Fußpflege & Wohlfühlpflege, Wellness-Fußpflege, Shazay Head Spa Ritual, Kosmetik Behandlungen, Männerkosmetik und Waxing.",
        "inLanguage": "de-DE",
        "isPartOf": { "@id": WEBSITE_ID },
        "about": { "@id": BUSINESS_ID },
        "mainEntity": {
          "@type": "OfferCatalog",
          "name": "Behandlungen bei Schwesterherz",
          "itemListElement": [
            ...SERVICES.map((s) => ({
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": s.title,
                "description": s.description,
                "provider": { "@id": BUSINESS_ID },
                "areaServed": {
                  "@type": "City",
                  "name": "Neunkirchen-Seelscheid",
                },
              },
            })),
            ...extraServices.map((s) => ({
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": s.name,
                "description": s.description,
                "provider": { "@id": BUSINESS_ID },
                "areaServed": {
                  "@type": "City",
                  "name": "Neunkirchen-Seelscheid",
                },
              },
            })),
          ],
        },
      },
      buildBreadcrumbSchema([
        { name: "Startseite", path: "/" },
        { name: "Leistungen", path: "/leistungen" },
      ]),
    ],
  };
}

export function buildPackagesSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/preise#webpage`,
        "url": `${SITE_URL}/preise`,
        "name": "Pakete & Preise | Schwesterherz",
        "description":
          "Übersicht unserer Pflegepakete und Preise für medizinische Fußpflege, Kosmetik Behandlungen, Männer-Grooming, Wellness und das Shazay Head Spa Ritual.",
        "inLanguage": "de-DE",
        "isPartOf": { "@id": WEBSITE_ID },
        "about": { "@id": BUSINESS_ID },
        "mainEntity": {
          "@type": "OfferCatalog",
          "name": "Pflegepakete bei Schwesterherz",
          "itemListElement": PRICES.map((category) => ({
            "@type": "OfferCatalog",
            "name": category.title,
            ...(category.description ? { "description": category.description } : {}),
            "itemListElement": category.items.map((item) => ({
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": item.name,
                "provider": { "@id": BUSINESS_ID },
              },
            })),
          })),
        },
      },
      buildBreadcrumbSchema([
        { name: "Startseite", path: "/" },
        { name: "Pakete & Preise", path: "/preise" },
      ]),
    ],
  };
}

export function buildVoucherSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/gutscheine#webpage`,
        "url": `${SITE_URL}/gutscheine`,
        "name": "Gutscheine | Schwesterherz",
        "description":
          "Verschenke wohltuende Entspannung: Gestalte deinen persönlichen Schwesterherz Geschenkgutschein für Fußpflege, Kosmetik oder das Shazay Head Spa Ritual.",
        "inLanguage": "de-DE",
        "isPartOf": { "@id": WEBSITE_ID },
        "about": { "@id": BUSINESS_ID },
      },
      {
        "@type": "Product",
        "name": "Schwesterherz Geschenkgutschein",
        "description":
          "Gedruckte Boutique-Geschenkkarte für Fußpflege, Kosmetik, Männerkosmetik oder das Shazay Head Spa Ritual – zur Abholung im Studio in Neunkirchen-Seelscheid, 3 Jahre gültig.",
        "image": DEFAULT_OG_IMAGE,
        "brand": { "@id": BUSINESS_ID },
        "offers": {
          "@type": "AggregateOffer",
          "priceCurrency": "EUR",
          "lowPrice": "10",
          "availability": "https://schema.org/InStoreOnly",
          "url": `${SITE_URL}/gutscheine`,
          "seller": { "@id": BUSINESS_ID },
        },
      },
      buildBreadcrumbSchema([
        { name: "Startseite", path: "/" },
        { name: "Gutscheine", path: "/gutscheine" },
      ]),
    ],
  };
}

export function buildFaqSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/faq#webpage`,
        "url": `${SITE_URL}/faq`,
        "name": "FAQ | Schwesterherz",
        "inLanguage": "de-DE",
        "isPartOf": { "@id": WEBSITE_ID },
        "mainEntity": FAQS.map((faq) => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer,
          },
        })),
      },
      buildBreadcrumbSchema([
        { name: "Startseite", path: "/" },
        { name: "FAQ", path: "/faq" },
      ]),
    ],
  };
}

export function buildContactSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${SITE_URL}/kontakt#webpage`,
        "url": `${SITE_URL}/kontakt`,
        "name": "Kontakt & Termin | Schwesterherz",
        "description":
          "Vereinbaren Sie einen Termin bei Schwesterherz in Neunkirchen-Seelscheid. Hier finden Sie unsere Adresse, Telefonnummer und Öffnungszeiten.",
        "inLanguage": "de-DE",
        "isPartOf": { "@id": WEBSITE_ID },
        "mainEntity": {
          "@id": BUSINESS_ID,
          "telephone": CONTACT_INFO.phone,
          "email": CONTACT_INFO.email,
          "url": BOOKING_URL,
        },
      },
      buildBreadcrumbSchema([
        { name: "Startseite", path: "/" },
        { name: "Kontakt & Termin", path: "/kontakt" },
      ]),
    ],
  };
}

export function buildGallerySchema(): Record<string, unknown> {
  const images = [
    { src: "/images/Foot_care_01.png", caption: "Fußpflege nach medizinischer Art" },
    { src: "/images/schwesterherz_studio_8.jpg", caption: "Shazay Head Spa Massage" },
    { src: "/images/schwesterherz_studio_5.jpg", caption: "Entspannende Spa Atmosphäre" },
    { src: "/images/Head_massage_bed_01.png", caption: "Head Spa Behandlungsraum" },
    { src: "/images/Foot_care_02.png", caption: "Professionelle Fußpflege" },
    { src: "/images/schwesterherz_founders_1.jpg", caption: "Unser Team bei der Arbeit" },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageGallery",
        "@id": `${SITE_URL}/galerie#webpage`,
        "url": `${SITE_URL}/galerie`,
        "name": "Galerie | Schwesterherz",
        "description":
          "Einblicke in unsere Praxis Schwesterherz in Neunkirchen-Seelscheid. Sehen Sie Impressionen unserer Fußpflege und unseres Head Spas.",
        "inLanguage": "de-DE",
        "isPartOf": { "@id": WEBSITE_ID },
        "about": { "@id": BUSINESS_ID },
        "associatedMedia": images.map((img) => ({
          "@type": "ImageObject",
          "contentUrl": `${SITE_URL}${img.src}`,
          "caption": img.caption,
        })),
      },
      buildBreadcrumbSchema([
        { name: "Startseite", path: "/" },
        { name: "Galerie", path: "/galerie" },
      ]),
    ],
  };
}

export function buildLegalOrFormPageSchema(
  name: string,
  path: string
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl(path)}#webpage`,
        "url": pageUrl(path),
        "name": `${name} | ${SITE_NAME}`,
        "inLanguage": "de-DE",
        "isPartOf": { "@id": WEBSITE_ID },
        "about": { "@id": BUSINESS_ID },
      },
      buildBreadcrumbSchema([
        { name: "Startseite", path: "/" },
        { name, path },
      ]),
    ],
  };
}
