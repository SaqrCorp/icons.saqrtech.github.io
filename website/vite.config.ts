import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { type Plugin, defineConfig } from "vite";
import type { CatalogueCategory, Lang } from "./src/app-state.js";
import {
  CONTACT_EMAIL,
  ICONS_ORIGIN,
  PRODUCTS,
  REPO_URL,
  SAQR_TECH_ORIGIN,
  SECURITY_EMAIL,
} from "./src/constants.js";
import { renderLegalMarkup } from "./src/legal.js";
import { renderShellMarkup } from "./src/shell.js";
import { legalStructuredData, pageUrl, structuredData } from "./src/structured-data.js";

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url));

const ADDRESSES: Record<string, string> = {
  ICONS_ORIGIN,
  REPO_URL,
  SAQR_TECH_ORIGIN,
  WASL_ORIGIN: PRODUCTS.wasl,
  NOUR_ORIGIN: PRODUCTS.nour,
  SADIM_ORIGIN: PRODUCTS.sadim,
  SSHIELD_ORIGIN: PRODUCTS.sshield,
  CONTACT_EMAIL,
  SECURITY_EMAIL,
};

function withAddresses(text: string): string {
  return text.replace(/%([A-Z_]+)%/g, (match, key) => ADDRESSES[key] ?? match);
}

const fromRoot = (file: string) => fileURLToPath(new URL(`../${file}`, import.meta.url));
const readJson = <T>(file: string): T => JSON.parse(fs.readFileSync(fromRoot(file), "utf8")) as T;

/**
 * The page as it reads before script runs: the shell from src/shell.ts with the
 * counts from metadata/, and a sprite holding only the icons it draws. main.ts
 * binds to it and fills the sprite with every icon once the catalogue loads.
 * The legal page gets the same treatment from src/legal.ts.
 */
function staticShell(lang: Lang): string {
  const categories = readJson<CatalogueCategory[]>("metadata/categories.json");
  const total = readJson<unknown[]>("metadata/icons.json").length;
  return withSprite(
    renderShellMarkup({
      lang,
      total,
      categories,
      category: "all",
      query: "",
      dark: false,
      shortcutOn: true,
    }),
  );
}

/** The markup of #app, after a sprite holding only the icons it draws. */
function withSprite(markup: string): string {
  const ids = new Set(Array.from(markup.matchAll(/href="#saqr-([a-z0-9-]+)"/g), (m) => m[1]));
  const symbols = Array.from(ids, (id) => {
    const svg = fs.readFileSync(fromRoot(`icons/outline/${id}.svg`), "utf8");
    const body = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i)?.[1]?.trim() ?? "";
    return `<symbol id="saqr-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter">${body}</symbol>`;
  }).join("");
  const sprite = `<svg id="saqr-sprite" aria-hidden="true" style="display:none">${symbols}</svg>`;
  return `${sprite}<div id="app">${markup}</div>`;
}

/** A JSON-LD script tag for the page's <head>. */
function jsonLd(data: Record<string, unknown>) {
  return {
    tag: "script",
    attrs: { type: "application/ld+json" },
    children: JSON.stringify(data).replaceAll("<", "\\u003c"),
    injectTo: "head" as const,
  };
}

function sitemap(): string {
  const pairs = [
    [pageUrl("en"), pageUrl("ar")],
    [`${pageUrl("en")}legal/`, `${pageUrl("ar")}legal/`],
  ];
  const urls = pairs
    .flatMap(([en, ar]) => {
      const alternates = [
        `    <xhtml:link rel="alternate" hreflang="en" href="${en}" />`,
        `    <xhtml:link rel="alternate" hreflang="ar" href="${ar}" />`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${en}" />`,
      ].join("\n");
      return [en, ar].map((loc) => `  <url>\n    <loc>${loc}</loc>\n${alternates}\n  </url>`);
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

/**
 * Writes the addresses from src/constants.ts into the pages, the static shell
 * into each catalogue page, adds each indexed page's JSON-LD, and emits
 * robots.txt and sitemap.xml, so the host is written in one place.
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
        // The legal page: its text from src/legal.ts, its breadcrumb JSON-LD.
        if (/[\\/]legal[\\/]index\.html$/.test(ctx.filename)) {
          return {
            html: out.replace('<div id="app"></div>', () => withSprite(renderLegalMarkup(lang))),
            tags: [jsonLd(legalStructuredData(lang))],
          };
        }
        return {
          html: out.replace('<div id="app"></div>', () => staticShell(lang)),
          tags: [jsonLd(structuredData(lang))],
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
      this.emitFile({ type: "asset", fileName: ".well-known/security.txt", source: securityTxt() });
    },
  };
}

/**
 * RFC 9116 security contact: private reports go through GitHub, as
 * .github/SECURITY.md says, or by email. Renew Expires before it passes.
 */
function securityTxt(): string {
  return [
    `Contact: ${REPO_URL}/security/advisories/new`,
    `Contact: mailto:${SECURITY_EMAIL}`,
    "Expires: 2027-12-01T00:00:00.000Z",
    "Preferred-Languages: en, ar",
    `Canonical: ${ICONS_ORIGIN}/.well-known/security.txt`,
    `Policy: ${REPO_URL}/security/policy`,
    "",
  ].join("\n");
}

/**
 * The Arabic page preloads the Cairo files its first screen draws with. Late,
 * they rewrapped the hero title and pushed the icon showcase down (Lighthouse
 * mobile, 15 December 2026: CLS 0.19). The names are hashed, so they are read
 * from the bundle.
 */
function arabicFontPreload(): Plugin {
  return {
    name: "saqr-arabic-font-preload",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle || !/<html[^>]*\blang="ar"/.test(html)) return html;
        return Object.keys(ctx.bundle)
          .filter((file) => /\/cairo-(arabic|latin)-(400|700)-normal-[\w-]+\.woff2$/.test(file))
          .map((file) => ({
            tag: "link",
            attrs: {
              rel: "preload",
              href: `/${file}`,
              as: "font",
              type: "font/woff2",
              crossorigin: true,
            },
            injectTo: "head-prepend" as const,
          }));
      },
    },
  };
}

export default defineConfig({
  // Absolute asset paths: the same files are served at /, /ar/ and, for the
  // 404 page, at whatever address was mistyped.
  base: "/",
  plugins: [siteMetadata(), arabicFontPreload()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        en: page("./index.html"),
        ar: page("./ar/index.html"),
        legalEn: page("./legal/index.html"),
        legalAr: page("./ar/legal/index.html"),
        notFound: page("./404.html"),
      },
    },
  },
});
