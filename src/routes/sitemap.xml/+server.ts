/*
 * sitemap.xml, prerendered from the routes table: every page in both
 * languages, each with its hreflang alternates.
 */
import { PAGES } from '$lib/routes';
import { SITE_URL } from '$lib/config';

export const prerender = true;

export function GET() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = Object.values(PAGES).flatMap((paths) =>
    (['pl', 'en'] as const).map(
      (locale) => `  <url>
    <loc>${SITE_URL}${paths[locale]}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="pl" href="${SITE_URL}${paths.pl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${paths.en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${paths.pl}"/>
  </url>`,
    ),
  );
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
