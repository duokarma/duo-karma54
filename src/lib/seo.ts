import { useEffect } from 'react';

export interface SeoMetaOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  robots?: string;
  ogType?: 'website' | 'article' | 'profile';
  ogImage?: string;
  ogImageAlt?: string;
  jsonLd?: Record<string, unknown> | null;
}

export const SITE_URL = 'https://duokarma.in';
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;

export const COMPANY_NAME = 'DuoKarma';
export const OFFICIAL_COMPANY_POSITIONING =
  'DuoKarma is an independent software engineering and technology company based in Gandhinagar, Gujarat, India, building custom software, SaaS platforms, web and mobile apps, ERP/CRM systems, and AI-powered automation.';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeCanonical() {
  const el = document.head.querySelector('link[rel="canonical"]');
  if (el) el.remove();
}

export function useSeoMeta({
  title,
  description,
  canonicalPath,
  robots = 'index, follow',
  ogType = 'website',
  ogImage,
  ogImageAlt,
  jsonLd = null,
}: SeoMetaOptions) {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    upsertMeta('property', 'og:type', ogType);

    if (canonicalPath !== undefined) {
      const normalized = canonicalPath === '/' ? '/' : canonicalPath.replace(/\/+$/, '');
      const fullUrl = `${SITE_URL}${normalized}`;
      upsertCanonical(fullUrl);
      upsertMeta('property', 'og:url', fullUrl);
      upsertMeta('name', 'twitter:url', fullUrl);
    } else {
      removeCanonical();
    }

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    if (ogImage) {
      upsertMeta('property', 'og:image', ogImage);
      upsertMeta('name', 'twitter:image', ogImage);
    }
    if (ogImageAlt) {
      upsertMeta('property', 'og:image:alt', ogImageAlt);
      upsertMeta('name', 'twitter:image:alt', ogImageAlt);
    }

    const existingScript = document.getElementById('dk-route-schema');
    if (jsonLd) {
      const script = existingScript ?? document.createElement('script');
      script.id = 'dk-route-schema';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, canonicalPath, robots, ogType, ogImage, ogImageAlt, jsonLd]);
}
