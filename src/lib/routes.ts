/*
 * The site map: every page id with its Polish and English path. Navigation,
 * the language switch, hreflang links and sitemap.xml all read this table, so
 * a page is added in one place.
 */
import type { Locale } from './i18n';

export const PAGES = {
  home: { pl: '/', en: '/en/' },
  map: { pl: '/map/', en: '/en/map/' },
  registrations: { pl: '/registrations/', en: '/en/registrations/' },
  electric: { pl: '/electric/', en: '/en/electric/' },
  europe: { pl: '/europe/', en: '/en/europe/' },
  mycar: { pl: '/my-car/', en: '/en/my-car/' },
  sources: { pl: '/sources/', en: '/en/sources/' },
  support: { pl: '/support/', en: '/en/support/' },
  accessibility: { pl: '/accessibility/', en: '/en/accessibility/' },
} as const;

export type PageId = keyof typeof PAGES;

export const NAV: PageId[] = ['map', 'registrations', 'electric', 'europe', 'mycar'];

export function pathFor(id: PageId, locale: Locale): string {
  return PAGES[id][locale];
}

export function findPage(pathname: string): { id: PageId; locale: Locale } | null {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  for (const [id, paths] of Object.entries(PAGES) as [PageId, Record<Locale, string>][]) {
    if (paths.pl === normalized) return { id, locale: 'pl' };
    if (paths.en === normalized) return { id, locale: 'en' };
  }
  return null;
}

export function localeFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'pl';
}
