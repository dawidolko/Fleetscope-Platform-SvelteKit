/*
 * Build-time data for the English home page; the slice is shared with the
 * other language version of the same page.
 */
import { home } from '$lib/server/loaders';

export const load = () => home();
