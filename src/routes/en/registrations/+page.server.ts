/*
 * Build-time data for the English registrations page; the slice is shared with the
 * other language version of the same page.
 */
import { registrations } from '$lib/server/loaders';

export const load = () => registrations();
