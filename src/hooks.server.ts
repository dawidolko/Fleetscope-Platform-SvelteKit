/*
 * Server hook, used only while prerendering: it writes the page language into
 * <html lang>, so screen readers and the accessibility panel read Polish pages
 * as Polish and English pages as English.
 */
import type { Handle } from '@sveltejs/kit';
import { localeFromPath } from '$lib/routes';

export const handle: Handle = async ({ event, resolve }) => {
  const locale = localeFromPath(event.url.pathname);
  return resolve(event, {
    transformPageChunk: ({ html }) => html.replace('%fleetscope.lang%', () => locale),
  });
};
