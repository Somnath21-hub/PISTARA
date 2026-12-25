import { useEffect } from 'react';

const SITE_URL = 'https://pistara.in';
const DEFAULT_IMAGE = `${SITE_URL}/images/hero-brass-bowls.webp`;

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Lightweight zero-dependency route metadata & Schema.org JSON-LD updater.
 */
export default function SEOHead({
  title,
  description,
  path = '/',
  image = DEFAULT_IMAGE,
  robots = 'index, follow',
  type = 'website',
  jsonLd = null,
}) {
  useEffect(() => {
    const canonical = `${SITE_URL}${path}`;
    const absoluteImage = image.startsWith('http') ? image : `${SITE_URL}${image}`;

    if (title) document.title = title;
    if (description) {
      upsertMeta('meta[name="description"]', { name: 'description', content: description });
      upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
      upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
    }

    upsertMeta('meta[name="robots"]', { name: 'robots', content: robots });
    upsertLink('canonical', canonical);

    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title || document.title });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: absoluteImage });

    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title || document.title });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: absoluteImage });

    const scriptId = 'pistara-route-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = scriptId;
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [title, description, path, image, robots, type, jsonLd]);

  return null;
}
