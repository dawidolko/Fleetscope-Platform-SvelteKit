/*
 * Build-time data for the English europe page; the slice is shared with the
 * other language version of the same page.
 */
import { europe } from '$lib/server/loaders';

export const load = () => europe();
