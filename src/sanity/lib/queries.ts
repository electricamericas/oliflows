// GROQ queries. Kept as plain strings so no extra query dependency is needed.
// The default projection returns nested block arrays (card content, grid items,
// button groups) inline — exactly what the recursive renderer walks.

export const PAGE_QUERY = `*[_type == "page" && slug.current == $slug][0]`;

/** Available for building static paths / sitemaps if you switch to prerender. */
export const PAGES_SLUGS_QUERY = `*[_type == "page" && defined(slug.current)]{ "slug": slug.current }`;

/** Lighter query when you only need the <head> data. */
export const PAGE_META_QUERY = `*[_type == "page" && slug.current == $slug][0]{
  title, metaTitle, metaDescription, ogImage
}`;

export const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  siteName,
  logo,
  lang,
  showSearch,
  showLocale,
  nav[]{
    label, kind, href,
    children[]{ label, href, description },
    columns[]{ links[]{ label, href, description } }
  },
  navButtons[]{ label, href, variant },
  footer{
    tagline, socialTitle, bottomText,
    groups[]{ title, links[]{ label, href } },
    social[]{ platform, href },
    bottomLinks[]{ label, href }
  }
}`;
