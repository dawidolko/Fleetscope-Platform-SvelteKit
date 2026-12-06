/*
 * Server hook, used only while prerendering: it writes the page language into
 * <html lang>, so screen readers and the accessibility panel read Polish pages
 * as Polish and English pages as English, and links the web app manifest of
 * the same language.
 */
import type { Handle } from '@sveltejs/kit';
import { localeFromPath } from '$lib/routes';

export const handle: Handle = async ({ event, resolve }) => {
  const locale = localeFromPath(event.url.pathname);
  return resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace('%fleetscope.lang%', () => locale)
        .replace('%fleetscope.manifest%', () =>
          locale === 'en' ? 'manifest-en.webmanifest' : 'manifest.webmanifest',
        ),
  });
};
