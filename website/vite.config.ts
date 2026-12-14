import { fileURLToPath } from "node:url";
import { type Plugin, defineConfig } from "vite";
import { ICONS_ORIGIN, PRODUCTS, REPO_URL, SAQR_TECH_ORIGIN, X_URL } from "./src/constants.js";
import { pageUrl, structuredData } from "./src/structured-data.js";

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url));

const ADDRESSES: Record<string, string> = {
  ICONS_ORIGIN,
  REPO_URL,
  SAQR_TECH_ORIGIN,
  WASL_ORIGIN: PRODUCTS.wasl,
  NOUR_ORIGIN: PRODUCTS.nour,
  SADIM_ORIGIN: PRODUCTS.sadim,
  SSHIELD_ORIGIN: PRODUCTS.sshield,
  X_URL,
};

function withAddresses(text: string): string {
  return text.replace(/%([A-Z_]+)%/g, (match, key) => ADDRESSES[key] ?? match);
}

function sitemap(): string {
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="en" href="${pageUrl("en")}" />`,
    `    <xhtml:link rel="alternate" hreflang="ar" href="${pageUrl("ar")}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl("en")}" />`,
  ].join("\n");
  const urls = [pageUrl("en"), pageUrl("ar")]
    .map((loc) => `  <url>\n    <loc>${loc}</loc>\n${alternates}\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

/**
 * Writes the addresses from src/constants.ts into the pages, adds each
 * indexed page's JSON-LD, and emits robots.txt and sitemap.xml, so the host
 * is written in one place.
 */
function siteMetadata(): Plugin {
  return {
    name: "saqr-site-metadata",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const out = withAddresses(html);
        // 404.html is served at any mistyped address and is not indexed.
        if (ctx.filename.endsWith("404.html")) return out;
        const lang = /<html[^>]*\blang="ar"/.test(out) ? "ar" : "en";
        return {
          html: out,
          tags: [
            {
              tag: "script",
              attrs: { type: "application/ld+json" },
              children: JSON.stringify(structuredData(lang)).replaceAll("<", "\\u003c"),
              injectTo: "head",
            },
          ],
        };
      },
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${ICONS_ORIGIN}/sitemap.xml\n`,
      });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap() });
    },
  };
}

export default defineConfig({
  // Absolute asset paths: the same files are served at /, /ar/ and, for the
  // 404 page, at whatever address was mistyped.
  base: "/",
  plugins: [siteMetadata()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        en: page("./index.html"),
        ar: page("./ar/index.html"),
        notFound: page("./404.html"),
      },
    },
  },
});
