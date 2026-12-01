/*
 * The page's locale and translator, derived from the URL. Components call
 * useI18n() instead of receiving the locale through every prop.
 */
import { page } from '$app/state';
import { localeFromPath } from './routes';
import { translator, type Locale, type Translate } from './i18n';

export function useI18n(): { locale: Locale; t: Translate } {
  const locale = localeFromPath(page.url.pathname);
  return { locale, t: translator(locale) };
}
