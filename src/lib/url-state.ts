/*
 * Filters that live in the address bar, so every view can be linked. Pages
 * are prerendered without a query string, so the parameters are read only in
 * the browser after the page loads, and written back with replaceState
 * whenever a filter changes, without adding history entries.
 */
import { replaceState } from '$app/navigation';

export function readParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

export function writeParams(
  values: Record<string, string | null | undefined>,
  defaults: Record<string, string> = {},
) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(values)) {
    if (value === null || value === undefined || value === '' || defaults[key] === value) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  }
  if (url.href === window.location.href) return;
  try {
    replaceState(url, {});
  } catch {
    history.replaceState(history.state, '', url);
  }
}

export function readInt(
  params: URLSearchParams,
  key: string,
  fallback: number,
  allowed?: number[],
): number {
  const value = Number(params.get(key));
  if (!Number.isInteger(value) || value < 1) return fallback;
  return allowed && !allowed.includes(value) ? fallback : value;
}
