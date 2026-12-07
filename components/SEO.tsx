import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from '../utils/schema';

interface SEOProps {
  title: string;
  description: string;
  name?: string;
  type?: string;
  schema?: Record<string, unknown> | string;
  noIndex?: boolean;
  image?: string;
  imageAlt?: string;
  exactTitle?: boolean;
}

export default function SEO({
  title,
  description,
  name = SITE_NAME,
  type = 'website',
  schema,
  noIndex = false,
  image = DEFAULT_OG_IMAGE,
  imageAlt = 'Schwesterherz – Fußpflege & Shazay Head Spa Ritual in Neunkirchen-Seelscheid',
  exactTitle = false,
}: SEOProps) {
  const location = useLocation();
  const normalizedPath =
    location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, '');
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const fullTitle = exactTitle ? title : `${title} | ${name}`;
  const robotsContent = noIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const serializedSchema =
    typeof schema === 'string'
      ? schema
      : schema
        ? JSON.stringify(schema)
        : undefined;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robotsContent} />
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="de-DE" href={canonicalUrl} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:locale" content="de_DE" />
      <meta property="og:site_name" content={name} />

      {/* Twitter */}
      <meta name="twitter:creator" content={name} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {serializedSchema && (
        <script type="application/ld+json">{serializedSchema}</script>
      )}
    </Helmet>
  );
}
