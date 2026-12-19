import { absoluteUrl } from '@/config';
import { enabledLocales } from '@/i18n/locales';

/** Sitemap with hreflang alternates for every enabled locale. */
export const GET = () => {
  const alts = enabledLocales.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.tag}" href="${absoluteUrl(l.path)}"/>`).join('\n');
  const urls = enabledLocales
    .map((l) => `  <url>\n    <loc>${absoluteUrl(l.path)}</loc>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl('')}"/>\n  </url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
