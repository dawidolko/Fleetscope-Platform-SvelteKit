/*
 * Build-time data for the English sources page; the slice is shared with the
 * other language version of the same page.
 */
import { sources } from '$lib/server/loaders';

export const load = () => sources();
