/*
 * The pages the browser suites visit, in both languages, and the address of
 * the built site they run against (TEST_BASE_URL, by default the local
 * `npm run serve` port).
 */
export const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:4791';

export const PAGES = [
  '/',
  '/en/',
  '/mapa/',
  '/en/map/',
  '/rejestracje/',
  '/en/registrations/',
  '/elektryczne/',
  '/en/electric/',
  '/europa/',
  '/en/europe/',
  '/moje-auto/',
  '/en/my-car/',
  '/zrodla/',
  '/en/sources/',
  '/wsparcie/',
  '/en/support/',
  '/dostepnosc/',
  '/en/accessibility/',
];
