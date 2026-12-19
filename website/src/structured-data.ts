/**
 * JSON-LD for the catalogue and legal pages, written into each page's <head>
 * at build time by the Vite plugin in vite.config.ts. Not loaded in the browser.
 *
 * The Organization node is the company node every Saqr Tech site writes, with
 * the same @id, name, logo and sameAs, so search engines read every site as
 * published by one organization. sameAs lists the GitHub organisation only:
 * Saqr Tech has no social accounts.
 */
import type { Lang } from "./app-state.js";
import { ICONS_ORIGIN, ogImagePath, REPO_URL, SAQR_TECH_ORIGIN } from "./constants.js";
import { ar } from "./i18n/ar.js";
import { en } from "./i18n/en.js";

/** Each language has its own address: English at /, Arabic at /ar/. */
export function pageUrl(lang: Lang): string {
  return `${ICONS_ORIGIN}${lang === "ar" ? "/ar/" : "/"}`;
}

const orgId = `${SAQR_TECH_ORIGIN}/#organization`;
const siteId = `${ICONS_ORIGIN}/#website`;
const sourceId = `${ICONS_ORIGIN}/#source`;

/** The legal page's address in each language. */
export function legalUrl(lang: Lang): string {
  return `${pageUrl(lang)}legal/`;
}

/** The shared Saqr Tech company node, the same on every Saqr Tech site. */
export function organizationNode(): Record<string, unknown> {
  return {
    "@type": "Organization",
    "@id": orgId,
    name: en.navSaqrTech,
    alternateName: ar.navSaqrTech,
    url: `${SAQR_TECH_ORIGIN}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SAQR_TECH_ORIGIN}/brand/icon-512.png`,
      width: 512,
      height: 512,
    },
    sameAs: ["https://github.com/SaqrCorp"],
  };
}

function websiteNode(lang: Lang): Record<string, unknown> {
  const dict = lang === "ar" ? ar : en;
  return {
    "@type": "WebSite",
    "@id": siteId,
    url: `${ICONS_ORIGIN}/`,
    name: en.productName,
    alternateName: ar.productName,
    description: dict.metaDescription,
    inLanguage: ["en", "ar"],
    publisher: { "@id": orgId },
  };
}

export function structuredData(lang: Lang): Record<string, unknown> {
  const dict = lang === "ar" ? ar : en;
  const url = pageUrl(lang);
  const image = `${ICONS_ORIGIN}${ogImagePath(lang)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(lang),
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: dict.pageTitle,
        description: dict.metaDescription,
        inLanguage: lang,
        isPartOf: { "@id": siteId },
        about: { "@id": sourceId },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: image,
          width: 1200,
          height: 630,
          caption: dict.ogImageAlt,
        },
      },
      organizationNode(),
      {
        // The set as its repository describes it: SVG sources, packages and
        // the font build, under the licences in the repository root.
        "@type": "SoftwareSourceCode",
        "@id": sourceId,
        name: en.productName,
        alternateName: ar.productName,
        description: dict.metaDescription,
        url: `${ICONS_ORIGIN}/`,
        codeRepository: REPO_URL,
        license: [
          `${REPO_URL}/blob/main/LICENSE-LUCIDE`,
          `${REPO_URL}/blob/main/LICENSE-CC-BY-4.0`,
          `${REPO_URL}/blob/main/LICENSE-MIT`,
        ],
        isBasedOn: "https://lucide.dev/",
        image,
        publisher: { "@id": orgId },
      },
    ],
  };
}

/**
 * The legal page: its WebPage and a BreadcrumbList from the catalogue to the
 * page, in the page's language, beside the site and company nodes.
 */
export function legalStructuredData(lang: Lang): Record<string, unknown> {
  const dict = lang === "ar" ? ar : en;
  const url = legalUrl(lang);
  const breadcrumbId = `${url}#breadcrumb`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(lang),
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: dict.legalPageTitle,
        description: dict.legalMetaDescription,
        inLanguage: lang,
        isPartOf: { "@id": siteId },
        publisher: { "@id": orgId },
        breadcrumb: { "@id": breadcrumbId },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: dict.productName, item: pageUrl(lang) },
          { "@type": "ListItem", position: 2, name: dict.legalTitle, item: url },
        ],
      },
      organizationNode(),
    ],
  };
}
