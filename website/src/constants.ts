/**
 * The site's addresses, written once. The HTML pages, robots.txt and
 * sitemap.xml read them through the Vite plugin in vite.config.ts, which
 * replaces %ICONS_ORIGIN%, %REPO_URL% and %SAQR_TECH_ORIGIN% at build time.
 */
export const ICONS_ORIGIN = "https://icons.sqr.workers.dev";
export const SAQR_TECH_ORIGIN = "https://saqrtech.sqr.workers.dev";
export const REPO_URL = "https://github.com/SaqrCorp/icons.saqrtech.github.io";

/** Link preview card per language, rendered by scripts/social-images.mjs. */
export function ogImagePath(lang: "en" | "ar"): string {
  return `/og/saqr-icons-${lang}.png`;
}
