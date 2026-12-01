/*
 * Number, date and name formatting for both locales, built on Intl so that
 * separators, month names and country names follow the reader's language.
 */
import type { Locale } from './i18n';

const tags: Record<Locale, string> = { pl: 'pl-PL', en: 'en-GB' };

export function formatNumber(locale: Locale, value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–';
  return new Intl.NumberFormat(tags[locale], {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPercent(
  locale: Locale,
  share: number | null | undefined,
  digits = 1,
): string {
  if (share === null || share === undefined || Number.isNaN(share)) return '–';
  return new Intl.NumberFormat(tags[locale], {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(share);
}

export function formatChange(
  locale: Locale,
  change: number | null | undefined,
  digits = 1,
): string {
  if (change === null || change === undefined || Number.isNaN(change)) return '–';
  return new Intl.NumberFormat(tags[locale], {
    style: 'percent',
    signDisplay: 'exceptZero',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(change);
}

export function monthName(locale: Locale, month: number, style: 'long' | 'short' = 'long'): string {
  return new Intl.DateTimeFormat(tags[locale], { month: style, timeZone: 'UTC' }).format(
    new Date(Date.UTC(2020, month - 1, 1)),
  );
}

export function formatMonth(locale: Locale, key: string | null | undefined): string {
  if (!key) return '–';
  const [year, month] = key.split('-').map(Number);
  return new Intl.DateTimeFormat(tags[locale], {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function formatDate(locale: Locale, iso: string | null | undefined): string {
  if (!iso) return '–';
  return new Intl.DateTimeFormat(tags[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Warsaw',
  }).format(new Date(iso));
}

const ISO_REGION: Record<string, string> = { EL: 'GR', UK: 'GB' };

export function countryName(locale: Locale, code: string, euLabel: string): string {
  if (code.startsWith('EU')) return euLabel;
  try {
    const names = new Intl.DisplayNames([tags[locale]], { type: 'region' });
    return names.of(ISO_REGION[code] ?? code) ?? code;
  } catch {
    return code;
  }
}
