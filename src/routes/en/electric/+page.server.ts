/*
 * Build-time data for the English electric page; the slice is shared with the
 * other language version of the same page.
 */
import { electric } from '$lib/server/loaders';

export const load = () => electric();
