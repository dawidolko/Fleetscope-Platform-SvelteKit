<!--
  Per-page metadata: title, description, canonical address, hreflang links
  for both languages, Open Graph and Twitter cards, and JSON-LD (the site,
  the page, the breadcrumb trail the layout shows, and whatever the page
  adds). Every page passes its id, so the alternate addresses come from the
  routes table. The brand goes at the end of every title.
-->
<script lang="ts">
  import { useI18n } from '$lib/context';
  import { PAGES, type PageId } from '$lib/routes';
  import { SITE_NAME, SITE_URL, AUTHOR_NAME, AUTHOR_URL } from '$lib/config';
  import { crumbsFor } from '$lib/crumbs';
  import { serializeJsonLd } from '$lib/json-ld';

  let {
    id,
    title,
    description,
    jsonLd = [],
  }: { id: PageId; title: string; description: string; jsonLd?: object[] } = $props();

  const i18n = $derived(useI18n());
  const fullTitle = $derived(`${title} | ${SITE_NAME}`);
  const crumbs = $derived(crumbsFor(id, i18n.locale, i18n.t));
  const canonical = $derived(`${SITE_URL}${PAGES[id][i18n.locale]}`);
  const image = `${SITE_URL}/og-default.png`;
  const graph = $derived([
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      inLanguage: ['pl', 'en'],
      author: { '@type': 'Person', name: AUTHOR_NAME, url: AUTHOR_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: fullTitle,
      description,
      url: canonical,
      inLanguage: i18n.locale,
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
    },
    ...(crumbs.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: crumbs.map((crumb, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: crumb.name,
              item: `${SITE_URL}${crumb.path}`,
            })),
          },
        ]
      : []),
    ...jsonLd,
  ]);
  const script = $derived(
    `<script type="application/ld+json">${serializeJsonLd(graph)}</` + 'script>',
  );
</script>

<svelte:head>
  <title>{fullTitle}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  <link rel="alternate" hreflang="pl" href={`${SITE_URL}${PAGES[id].pl}`} />
  <link rel="alternate" hreflang="en" href={`${SITE_URL}${PAGES[id].en}`} />
  <link rel="alternate" hreflang="x-default" href={`${SITE_URL}${PAGES[id].pl}`} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:title" content={fullTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonical} />
  <meta property="og:image" content={image} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={i18n.t('seo.ogAlt')} />
  <meta property="og:locale" content={i18n.locale === 'pl' ? 'pl_PL' : 'en_GB'} />
  <meta property="og:locale:alternate" content={i18n.locale === 'pl' ? 'en_GB' : 'pl_PL'} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={fullTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={image} />
  <meta name="theme-color" content="#191b1f" />
  {@html script}
</svelte:head>
