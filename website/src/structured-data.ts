/**
 * JSON-LD for the catalogue pages, written into each page's <head> at build
 * time by the Vite plugin in vite.config.ts. Not loaded in the browser.
 *
 * The Organization node uses the same @id as the Saqr Tech site, so search
 * engines read both sites as published by one organization.
 */
import type { Lang } from "./app-state.js";
import { ICONS_ORIGIN, REPO_URL, SAQR_TECH_ORIGIN, X_URL, ogImagePath } from "./constants.js";
import { ar } from "./i18n/ar.js";
import { en } from "./i18n/en.js";

/** Each language has its own address: English at /, Arabic at /ar/. */
export function pageUrl(lang: Lang): string {
  return `${ICONS_ORIGIN}${lang === "ar" ? "/ar/" : "/"}`;
}

export function structuredData(lang: Lang): Record<string, unknown> {
  const dict = lang === "ar" ? ar : en;
  const url = pageUrl(lang);
  const image = `${ICONS_ORIGIN}${ogImagePath(lang)}`;
  const orgId = `${SAQR_TECH_ORIGIN}/#organization`;
  const siteId = `${ICONS_ORIGIN}/#website`;
  const sourceId = `${ICONS_ORIGIN}/#source`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": siteId,
        url: `${ICONS_ORIGIN}/`,
        name: en.productName,
        alternateName: ar.productName,
        description: dict.metaDescription,
        inLanguage: ["en", "ar"],
        publisher: { "@id": orgId },
      },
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
      {
        "@type": "Organization",
        "@id": orgId,
        name: en.navSaqrTech,
        alternateName: ar.navSaqrTech,
        url: `${SAQR_TECH_ORIGIN}/`,
        logo: `${ICONS_ORIGIN}/brand/icon-512.png`,
        sameAs: ["https://github.com/SaqrCorp", X_URL],
      },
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
