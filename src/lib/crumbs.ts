/*
 * The breadcrumb trail of a page: home, then the page itself. The layout shows
 * it above every inner page and Seo.svelte writes the same trail as
 * BreadcrumbList data, so the two always match.
 */
import type { Locale, Translate } from './i18n';
import { PAGES, type PageId } from './routes';

export interface Crumb {
  name: string;
  path: string;
}

export function crumbsFor(id: PageId, locale: Locale, t: Translate): Crumb[] {
  if (id === 'home') return [];
  return [
    { name: t('crumbs.home'), path: PAGES.home[locale] },
    { name: t(`nav.${id}`), path: PAGES[id][locale] },
  ];
}
