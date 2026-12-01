/*
 * One load function per page, shared by the Polish and English routes. They
 * run while the site is prerendered and return the page's slice of data.
 */
export {
  homeData as home,
  mapData as map,
  registrationsData as registrations,
  electricData as electric,
  europeData as europe,
  myCarData as mycar,
  sourcesData as sources,
} from './data';
