import React, { useEffect } from 'react';
import { SUPPORTED_LOCALES } from '../domain/i18n.ts';

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Dynamic SEO metadata, canonical URL, 6-language hreflang links, robots guard,
 * and Schema.org JSON-LD structured data injector.
 */
export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  canonicalPath,
  ogImage = '/brand/bakera-thumbnail.jpg?v=2',
  noIndex = false,
  jsonLd,
}) => {
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://bakera-beta.vercel.app';
    const path = canonicalPath || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalUrl = `${origin}${path}`;
    const fullTitle = title.includes('BAKERA') ? title : `${title} | BAKERA`;

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImage.startsWith('http') ? ogImage : `${origin}${ogImage}`);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);

    if (!noIndex) {
      upsertLink('canonical', canonicalUrl);
      SUPPORTED_LOCALES.forEach((loc) => {
        const sep = canonicalUrl.includes('?') ? '&' : '?';
        upsertLink('alternate', `${canonicalUrl}${sep}lang=${loc}`, loc);
      });
      upsertLink('alternate', canonicalUrl, 'x-default');
    }

    const scriptId = 'bakera-dynamic-jsonld';
    const prev = document.getElementById(scriptId);
    if (prev) prev.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const node = document.getElementById(scriptId);
      if (node) node.remove();
    };
  }, [title, description, canonicalPath, ogImage, noIndex, jsonLd]);

  return null;
};
