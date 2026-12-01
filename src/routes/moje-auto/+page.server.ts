/*
 * Build-time data for the Polish mycar page; the slice is shared with the
 * other language version of the same page.
 */
import { mycar } from '$lib/server/loaders';

export const load = () => mycar();
