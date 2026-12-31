# Changelog

## Unreleased

- Support has two choices, GitHub Sponsors and Buy Coffee. The empty place kept for a Patronite link is gone, together with its texts.

## 1.2.0 (2026-12-31)

The counties of Poland on a map.

- The Poland map page shows all counties at once, coloured by the cars registered in the month, by the electric or the imported share or by the average production year. A county opens a panel with its place among all counties, its types of drive and its leading makes. It can be chosen on the map, in a list or in the table, and the link to the page keeps the choice.
- The electric curve lists the share of electric cars in every voivodeship for the latest month of the CEPiK API. The page said the API was not responding although the November figures had arrived.
- The table lists the counties of the chosen voivodeship from the highest figure down and writes their names as the official register does.
- County outlines come from the State Register of Borders (GUGiK). The 45 counties around cities that have no records of their own in the CEPiK data are drawn as one area with their city, and the page says so.
- An unknown make in the CEPiK records no longer appears as "?" among the leading makes of a county.

## 1.1.2 (2026-12-26)

New pictures for shared links.

- Shared links have a new picture: the page itself above a band with the logo, the name and the address.

## 1.1.1 (2026-12-25)

Small fixes.

- The update notice fits a phone: the words and the close button on one row, "Refresh" over the full width below, so nothing runs out of the box at 320 px.
- The support button hides while the accessibility panel is open, so the two no longer stand on each other.

## 1.1.0 (2026-12-07)

- Support in the navigation: a heart pill ("Wesprzyj" / "Support") before the language switch opens a small panel with GitHub Sponsors and Buy Coffee on hover, focus, click or tap, and closes on Escape or a click elsewhere; between 1001 and 1100 px it shows only the heart, and the folded menu ends with the two options as full-width buttons. The navigation now folds into the menu up to 1000 px (it used to wrap onto two lines between 761 and 1100 px), and the theme switch shows only its icon between 1001 and 1100 px.
- The shared floating support button sits above the accessibility button (`static/support/`), and the footer leaves room for both below 1360 px so they never cover its last row. The service worker caches it at install with the start pages.
- Support: the footer offers two equal choices, GitHub Sponsors and Buy Coffee (buycoffee.to), with their marks, under one short line; both open in a new tab. The support page lists Buy Coffee next to GitHub Sponsors, and `.github/FUNDING.yml` carries both.
- Fleetscope can be installed as an app: a manifest per language with a maskable icon, a service worker that keeps pages and data network-first (offline falls back to the last copy) and caches only hashed build files, a notice with a reload button when a new version is deployed, and an "Install app" button in the footer that appears only where the browser offers installation (with a Share hint on iOS).
- Search: every page has a title of 50 to 60 characters with the brand at the end (the home page too) and a description of 140 to 160 that ends with what to do next, in both languages.
- Inner pages show a breadcrumb trail above the page header and carry the same trail as BreadcrumbList data; the home page adds the author (Person) and its visible FAQ (FAQPage).
- JSON-LD goes through one serialiser that escapes `<`, `>`, `&` and the line separators, so no data value can close its script tag.
- The crawl test checks titles, descriptions, one h1, canonicals, Open Graph tags, JSON-LD and breadcrumb and FAQ data against the page on every sitemap URL.
- Inner pages: the "On this page" sidebar becomes a sticky row of register tabs, the current section lifted like the tab of a filed card with its teal band, so charts, maps and tables get the full width; a page with a single section shows no tabs.
- My car: the make, model and year pickers share one grid and one width.
- The theme toggle keeps the same border as the language switch in the dark theme.

## 1.0.0 (2026-12-03)

- A new identity: the registration office meets a data atlas. Register cards with the field codes of the registration certificate (B, D.1, D.3, P.3), the whole fleet written into the comb boxes of a form, data dates as rubber stamps, a graticule under every page, and a calm civic palette of registry paper, slate ink, petrol teal and stamp red. Source Serif 4 for titles and Public Sans for text and figures replace Barlow. A new mark (a folded atlas sheet), icons and sharing image.
- One control height (44 px) and one radius for selects, buttons, the language and theme switches, the menu, slider arrows and back to top; disclosure arrows have their own padding; focus and hover in the accent colour.
- My car: a clear stamp while the CEPiK API has not delivered a month yet, instead of an awkward empty period.
- Copy no longer describes the site as a dashboard of gauges.

## 1.0.0-rc.3 (2026-12-02)

- Every inner page opens with a photographic header (CC0 and public-domain photographs, one per page) that carries the title, the data stamp with a live lamp and up to four live figures from the page's own data.
- Sliders with scroll-snap, previous and next buttons inside the viewport, keyboard arrows and swipe: vehicle types on Registrations, voivodeships in order on the Poland map, the top twelve countries on Europe, year by year on the electric curve, the most common makes on My car, and the related pages as photo cards at the end of every page.
- Support and Accessibility pages rebuilt with the same header, cards and the related-pages slider.
- Polish: chart axes and tooltips use the reader's number format (150 000, not 150,000); data stamps no longer put a month in the wrong case; photo titles and licences have Polish versions; the EuroGeographics notice is introduced in Polish and marked as English.
- Styled selects with a chevron, focus and hover states, a rows-per-page select to match, table headers on a tinted row with row hover, "show the table" as a pill, and a section navigation title without capitals.

## 1.0.0-rc.2 (2026-12-02)

- Map controls rebuilt: zoom in, zoom out, reset view and full screen as 44 px buttons with strong contrast, tooltips and a visible focus ring.
- Every inner page has an "On this page" navigation with scroll-spy (sticky on wide screens, a collapsible bar on phones), anchors with scroll margin, an animated indicator and a closing strip of related pages.
- Pagination (10, 25, 50 rows, previous, next, numbered pages, range, address state) for the country, region, voivodeship, county, ranking and make-model tables.
- Europe shows the selected country's figures and rank in a side panel next to the map.
- Each page shows the source and date of its data at the top.
- Motion: sections fade in as they scroll into view, page transitions with the View Transitions API, hover and focus micro-interactions; all of it off under reduced motion.

## 1.0.0-rc.1 (2026-12-01)

- Home hero shows the source month and the fetch date under the dial; any source older than three refresh intervals is labelled as stale.
- Mobile menu closes with Escape and on navigation, keeps Tab inside while open and returns focus to its button.
- Footer: back-to-top button, language switch, external links with noopener noreferrer.
- Strict Content-Security-Policy (hashes, no unsafe-eval, no third-party origins) and a referrer policy.
- Maps paint a light SVG preview at once and load the zoomable map on first touch, hover or focus: Lighthouse performance on the map page rises from 74 to the 95+ range on mobile.
- Map tooltips are kept inside the map frame.
- Home: photographic hero (CC0 motorway traffic) with scrim, live dial and stat tiles with a sparkline; How it works, data source status, FAQ and a closing call to action; image credits on the Sources page and in credits.json.
- English addresses for both languages (/map, /registrations, /electric, /europe, /my-car, /sources, /support, /accessibility); the old Polish addresses redirect through generated static pages listed in src/lib/redirects.json; a crawl test checks links, hreflang and redirects.
- New layout suite: no sideways scroll or off-screen element at 320, 360, 390, 768, 1024 and 1440 px in both themes.

## 0.9.0 (2026-12-01)

- Dashboard with a speedometer dial for the share of new cars in Poland that plug in, an odometer of the Polish car fleet, the latest month of first registrations and car density against the EU.
- Poland map: every voivodeship by first registrations, per 1,000 inhabitants, the change in a year and cars per 1,000 inhabitants, with a table and a panel for each voivodeship.
- Registrations month by month since 2014, by vehicle type and by voivodeship.
- The electric curve for every EU and EFTA country, with the share of new cars and of the fleet and a country ranking.
- Europe side by side for countries and NUTS 2 regions.
- Cars like mine and county figures, ready for the CEPiK API; both say so while the API does not respond.
- Polish and English, light and dark theme, links that keep every filter, an embed mode.
- Monthly data jobs for the CEPiK statistics (dane.gov.pl), the CEPiK API and Eurostat, with a shape check.
- Accessibility: tables for every map and chart, keyboard selection and keyboard scrolling of wide tables, the shared settings panel, axe tests in both themes and at phone width.
- SEO: titles, descriptions, canonical and hreflang links, Open Graph image, JSON-LD, sitemap, robots.txt and llms.txt.
- Deployment to GitHub Pages behind quality gates; support links for GitHub Sponsors.

## 0.1.0 (2026-11-30)

- The plan: features, data sources with their terms, architecture, technology stack, design direction and roadmap.
- The repository structure, the domain (fleetscope.dawidolko.pl) and the GitHub Sponsors button.
