/*
 * Build-time data for the English map page; the slice is shared with the
 * other language version of the same page.
 */
import { map } from '$lib/server/loaders';

export const load = () => map();
