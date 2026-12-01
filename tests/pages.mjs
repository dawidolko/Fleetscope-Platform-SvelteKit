/*
 * The pages the browser suites visit, in both languages, and the address of
 * the built site they run against (TEST_BASE_URL, by default the local
 * `npm run serve` port).
 */
export const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:4791';

export const PAGES = [
  '/',
  '/en/',
  '/map/',
  '/en/map/',
  '/registrations/',
  '/en/registrations/',
  '/electric/',
  '/en/electric/',
  '/europe/',
  '/en/europe/',
  '/my-car/',
  '/en/my-car/',
  '/sources/',
  '/en/sources/',
  '/support/',
  '/en/support/',
  '/accessibility/',
  '/en/accessibility/',
];
