/*
 * Translations. Every visible string lives in lang/pl.json and lang/en.json
 * under the same keys; t() picks the locale's string and fills {placeholders}.
 * A missing key falls back to Polish and then to the key itself, and the unit
 * tests check that both files carry the same keys.
 */
import pl from '$lang/pl.json';
import en from '$lang/en.json';

export const LOCALES = ['pl', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

const catalogs: Record<Locale, Record<string, string>> = { pl, en };

export type Translate = (key: string, params?: Record<string, string | number>) => string;

export function translator(locale: Locale): Translate {
  const catalog = catalogs[locale];
  return (key, params) => {
    const template = catalog[key] ?? catalogs.pl[key] ?? key;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in params ? String(params[name]) : match,
    );
  };
}

export function hasKey(locale: Locale, key: string): boolean {
  return key in catalogs[locale];
}
