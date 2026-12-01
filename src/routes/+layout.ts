/*
 * Every page is prerendered to a static file, and every address ends with a
 * slash, so GitHub Pages serves each one as a folder with an index.html.
 */
export const prerender = true;
export const trailingSlash = 'always';
