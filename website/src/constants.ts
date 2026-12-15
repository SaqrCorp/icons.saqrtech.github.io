// Hosts, contact and operator come from site.config.json at the repository
// root, the one place to change them (docs/LAUNCH-RUNBOOK.md). The HTML pages,
// robots.txt and sitemap.xml read these through the Vite plugin in
// vite.config.ts, which replaces %ICONS_ORIGIN%, %REPO_URL%,
// %SAQR_TECH_ORIGIN% and the product origins at build time.
import site from "../../site.config.json";

/** The catalogue's own origin, used for canonical links and CDN snippets. */
export const ICONS_ORIGIN = site.iconsOrigin;

/** The Saqr Tech website, linked from the header and footer. */
export const SAQR_TECH_ORIGIN = site.companyOrigin;

/**
 * Saqr Tech Community, the forum and help centre. The footer links the set's
 * help articles, its forum and its ideas there.
 */
export const COMMUNITY_ORIGIN = site.communityOrigin;

/** The general address, shown in the footer and on the legal page. */
export const CONTACT_EMAIL = site.contactEmail;

/** The security address; security.txt, the footer and the legal page list it beside GitHub's private reports. */
export const SECURITY_EMAIL = site.securityEmail;

/** The public source repository. */
export const REPO_URL = site.repository;

/** Who publishes the site, in English and Arabic; shown in the copyright line. */
export const OPERATOR = site.operator;

/** The other Saqr Tech products, linked from the footer of every page. */
export const PRODUCTS = site.products;

/** Link preview card per language, rendered by scripts/social-images.mjs. */
export function ogImagePath(lang: "en" | "ar"): string {
  return `/og/saqr-icons-${lang}.png`;
}
