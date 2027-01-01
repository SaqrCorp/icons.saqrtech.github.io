import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = path.resolve(".");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));

test("canonical SVGs, metadata, codepoints and categories agree", () => {
  const svgFiles = fs
    .readdirSync(path.join(ROOT, "icons/outline"))
    .filter((f) => f.endsWith(".svg"));
  const iconsMeta = JSON.parse(fs.readFileSync(path.join(ROOT, "metadata/icons.json"), "utf8"));
  const categoriesMeta = JSON.parse(
    fs.readFileSync(path.join(ROOT, "metadata/categories.json"), "utf8"),
  );
  const codepoints = JSON.parse(
    fs.readFileSync(path.join(ROOT, "metadata/codepoints.json"), "utf8"),
  );

  assert.ok(iconsMeta.length > 0);
  assert.equal(svgFiles.length, iconsMeta.length);
  assert.equal(Object.keys(codepoints).length, iconsMeta.length);

  for (const category of categoriesMeta) {
    const actual = iconsMeta.filter((icon) => icon.category === category.id).length;
    assert.equal(category.count, actual, `Category "${category.id}" count`);
  }
});

test("icon font glyphs are filled outlines of the icon strokes", async () => {
  const { outlineIconSvg } = await import("../scripts/font-building/outline-strokes.mjs");
  const glyph = outlineIconSvg(fs.readFileSync(path.join(ROOT, "icons/outline/check.svg"), "utf8"));
  const d = glyph.match(/<path d="([^"]+)"/)?.[1] ?? "";
  // The check mark is an open polyline; its outline is one closed contour.
  assert.equal(d.match(/M/g)?.length, 1);
  assert.ok(d.endsWith("Z"));
  // Calendar is a rounded frame with a divider: an outer contour plus holes.
  const calendar = outlineIconSvg(
    fs.readFileSync(path.join(ROOT, "icons/outline/calendar.svg"), "utf8"),
  );
  assert.ok((calendar.match(/M/g)?.length ?? 0) >= 3);
});

test("generated font files and CSS exist", () => {
  for (const ext of ["woff2", "woff", "ttf"]) {
    const fontPath = path.join(ROOT, "fonts/generated", `saqr-icons.${ext}`);
    assert.ok(fs.existsSync(fontPath), `Missing ${fontPath}`);
    assert.ok(fs.statSync(fontPath).size > 1000, `${fontPath} is unexpectedly small`);
  }

  const cssPath = path.join(ROOT, "fonts/css/saqr-icons.css");
  assert.ok(fs.existsSync(cssPath));
  const css = fs.readFileSync(cssPath, "utf8");
  assert.ok(css.includes("@font-face"));
  assert.ok(css.includes("font-display: block"));
  assert.ok(css.includes(".saqr-icon-ampersand::before"));
  assert.ok(css.includes("Lucide"), "Stylesheet must carry the Lucide notice");
});

test("core package exports and renderIconSvg work", async () => {
  const core = await import("../packages/core/dist/index.js");
  const svg = core.renderIconSvg("ampersand", { size: 32, strokeWidth: 2 });
  assert.ok(svg.startsWith("<svg "));
  assert.ok(svg.includes('width="32"'));
  assert.ok(svg.includes('stroke-width="2"'));
  assert.ok(svg.includes('viewBox="0 0 24 24"'));
  assert.throws(() => core.renderIconSvg("non-existent-icon-xyz"), /Unknown Saqr icon/);
  assert.throws(() => core.renderIconSvg("constructor"), /Unknown Saqr icon/);
  assert.equal(core.getIcon("toString"), undefined);
  assert.ok(core.renderIconSvg("ampersand").includes('aria-hidden="true"'));
  assert.ok(core.renderIconSvg("ampersand", { title: "And" }).includes('role="img"'));
});

test("React components render accessible SVG elements", async () => {
  const react = await import("../packages/react/dist/index.js");
  const decorative = react.Search.render({}, null);
  assert.equal(decorative.type, "svg");
  assert.equal(decorative.props["aria-hidden"], true);
  assert.equal(decorative.props.strokeWidth, 1.75);
  const labelled = react.Search.render({ title: "<Search>" }, null);
  assert.equal(labelled.props.role, "img");
  assert.ok(
    labelled.props.dangerouslySetInnerHTML.__html.startsWith("<title>&lt;Search&gt;</title>"),
  );
});

test("archives exist and contain the icons and license notices", () => {
  const allZip = path.join(ROOT, "dist/archives/saqr-icons-all.zip");
  assert.ok(fs.existsSync(allZip), "Missing saqr-icons-all.zip");
  // ZIP entry names are stored uncompressed, so they can be found in the raw bytes.
  const zip = fs.readFileSync(allZip).toString("latin1");
  for (const entry of [
    "LICENSE-CC-BY-4.0",
    "LICENSE-LUCIDE",
    "NOTICE",
    "metadata/icons.json",
    "svg/outline/search.svg",
  ]) {
    assert.ok(zip.includes(entry), `saqr-icons-all.zip is missing ${entry}`);
  }
});

test("website build outputs exist", () => {
  const indexHtml = path.join(ROOT, "website/dist/index.html");
  const catalogueJson = path.join(ROOT, "website/dist/generated/catalogue.json");
  const spriteSvg = path.join(ROOT, "website/dist/generated/saqr-sprite.svg");
  const notFound = path.join(ROOT, "website/dist/404.html");
  const fontCssPath = path.join(ROOT, "website/dist/generated/saqr-icons.css");
  const fontPath = path.join(ROOT, "website/dist/generated/fonts/saqr-icons.woff2");
  const headersPath = path.join(ROOT, "website/dist/_headers");
  assert.ok(fs.existsSync(indexHtml), "Missing website/dist/index.html");
  assert.ok(fs.existsSync(catalogueJson), "Missing website/dist/generated/catalogue.json");
  assert.ok(fs.existsSync(spriteSvg), "Missing website/dist/generated/saqr-sprite.svg");
  assert.ok(fs.existsSync(notFound), "Missing website/dist/404.html");
  assert.ok(fs.existsSync(fontCssPath), "Missing website/dist/generated/saqr-icons.css");
  assert.ok(fs.existsSync(fontPath), "Missing website/dist/generated/fonts/saqr-icons.woff2");
  const fontCss = fs.readFileSync(fontCssPath, "utf8");
  assert.ok(fontCss.includes('url("./fonts/saqr-icons.woff2")'));
  const headers = fs.readFileSync(headersPath, "utf8");
  assert.ok(headers.includes("Access-Control-Allow-Origin: *"));

  // The Vite plugin writes the addresses from src/constants.ts, the JSON-LD,
  // robots.txt and sitemap.xml.
  for (const page of [
    "index.html",
    "ar/index.html",
    "404.html",
    "legal/index.html",
    "ar/legal/index.html",
  ]) {
    const html = fs.readFileSync(path.join(ROOT, "website/dist", page), "utf8");
    assert.ok(!/%[A-Z_]+%/.test(html), `${page} has an address placeholder left`);
  }
  // The legal page reads without script: the build writes its text and footer.
  for (const page of ["legal/index.html", "ar/legal/index.html"]) {
    const html = fs.readFileSync(path.join(ROOT, "website/dist", page), "utf8");
    for (const part of ['id="license"', 'id="privacy"', 'id="trademarks"', 'id="security"']) {
      assert.ok(html.includes(part), `${page} has no ${part}`);
    }
  }
  // JSON-LD: the shared Saqr Tech company node on every indexed page, and a
  // breadcrumb from the catalogue on the legal page.
  const jsonLd = (page) => {
    const html = fs.readFileSync(path.join(ROOT, "website/dist", page), "utf8");
    const body = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(body, `${page} has no JSON-LD`);
    return JSON.parse(body)["@graph"];
  };
  const pages = {
    "index.html": `${site.iconsOrigin}/`,
    "ar/index.html": `${site.iconsOrigin}/ar/`,
    "legal/index.html": `${site.iconsOrigin}/legal/`,
    "ar/legal/index.html": `${site.iconsOrigin}/ar/legal/`,
  };
  for (const page of Object.keys(pages)) {
    const org = jsonLd(page).find((node) => node["@type"] === "Organization");
    assert.deepEqual(
      org,
      {
        "@type": "Organization",
        "@id": `${site.companyOrigin}/#organization`,
        name: "Saqr Tech",
        alternateName: "صقر تك",
        url: `${site.companyOrigin}/`,
        logo: {
          "@type": "ImageObject",
          url: `${site.companyOrigin}/brand/icon-512.png`,
          width: 512,
          height: 512,
        },
        sameAs: ["https://github.com/SaqrCorp"],
      },
      `${page} Organization node`,
    );
  }
  for (const [page, home, name] of [
    ["legal/index.html", pages["index.html"], "Legal"],
    ["ar/legal/index.html", pages["ar/index.html"], "المعلومات القانونية"],
  ]) {
    const graph = jsonLd(page);
    const crumbs = graph.find((node) => node["@type"] === "BreadcrumbList");
    assert.ok(crumbs, `${page} has no BreadcrumbList`);
    assert.deepEqual(
      crumbs.itemListElement.map((item) => [item.position, item.name, item.item]),
      [
        [1, page.startsWith("ar/") ? "أيقونات صقر" : "Saqr Icons", home],
        [2, name, pages[page]],
      ],
      `${page} breadcrumb`,
    );
    const webPage = graph.find((node) => node["@type"] === "WebPage");
    assert.equal(webPage.url, pages[page], `${page} WebPage url`);
    assert.equal(webPage.breadcrumb["@id"], crumbs["@id"], `${page} WebPage breadcrumb`);
  }
  for (const page of ["index.html", "ar/index.html"]) {
    const html = fs.readFileSync(path.join(ROOT, "website/dist", page), "utf8");
    // The page reads before and without script: the build writes the shell,
    // its stylesheet link and the sprite of the icons it draws.
    assert.match(html, /<link rel="stylesheet"[^>]*href="\/assets\/[^"]+\.css"/, page);
    for (const part of ['class="skip-link"', 'id="hero-title"', 'class="catalogue-noscript"']) {
      assert.ok(html.includes(part), `${page} has no ${part} before script runs`);
    }
    const sprite = html.match(/<svg id="saqr-sprite"[^>]*>([\s\S]*?)<\/svg><div id="app">/)?.[1];
    assert.ok(sprite, `${page} has no sprite`);
    for (const [, id] of html.matchAll(/<use href="#saqr-([a-z0-9-]+)"/g)) {
      assert.ok(sprite.includes(`id="saqr-${id}"`), `${page} draws ${id} with no symbol`);
    }
  }
  // The Arabic page's own words, without code, markup and Latin names, carry
  // Arabic-Indic digits only (owner decision, 15 December 2026).
  const arPage = fs.readFileSync(path.join(ROOT, "website/dist/ar/index.html"), "utf8");
  const arText = (arPage.match(/<div id="app">([\s\S]*)<\/body>/)?.[1] ?? "")
    .replace(/<(pre|code|svg|script|style)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\b(MIT|ISC) \d+(?:\.\d+)?/g, "")
    .replace(/[A-Za-z][\w.-]*/g, "");
  assert.ok(arText.includes("٢٬٠٥٥"), "the Arabic page counts the icons in Arabic-Indic digits");
  assert.deepEqual(arText.match(/[0-9]+/g) ?? [], [], "Western digits in the Arabic page's text");
  const robots = fs.readFileSync(path.join(ROOT, "website/dist/robots.txt"), "utf8");
  assert.match(robots, /^Sitemap: https:\/\/\S+\/sitemap\.xml$/m);
  const sitemap = fs.readFileSync(path.join(ROOT, "website/dist/sitemap.xml"), "utf8");
  // The catalogue and the legal page, each in English and Arabic.
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 4);
  assert.equal((sitemap.match(/hreflang="ar"/g) ?? []).length, 4);
  // Every URL has a lastmod: a commit date from Git (or the build's start),
  // a W3C datetime in UTC, never in the future.
  const entries = Array.from(sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g), (m) => m[1]);
  assert.equal(entries.length, 4);
  for (const entry of entries) {
    const loc = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    assert.match(lastmod ?? "", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, `${loc} lastmod`);
    assert.ok(Date.parse(lastmod) <= Date.now(), `${loc} lastmod is in the future`);
    // Reciprocal alternates: each page lists itself among them.
    assert.ok(entry.includes(`href="${loc}"`), `${loc} is not among its own alternates`);
  }
});

/** Width, height and whether a PNG can be transparent, from its header. */
function pngInfo(file) {
  const data = fs.readFileSync(file);
  assert.equal(data.subarray(1, 4).toString("latin1"), "PNG", `${file} is not a PNG`);
  const colorType = data[25];
  return {
    width: data.readUInt32BE(16),
    height: data.readUInt32BE(20),
    bytes: data.length,
    alpha: colorType === 4 || colorType === 6 || data.includes("tRNS"),
  };
}

test("link preview cards, site icons and page metadata", () => {
  const publicDir = path.join(ROOT, "website/public");
  for (const lang of ["en", "ar"]) {
    const card = pngInfo(path.join(publicDir, `og/saqr-icons-${lang}.png`));
    assert.deepEqual([card.width, card.height], [1200, 630], `${lang} card size`);
    assert.ok(card.bytes < 300 * 1024, `${lang} card is ${card.bytes} bytes`);
  }

  const apple = pngInfo(path.join(publicDir, "apple-touch-icon.png"));
  assert.deepEqual([apple.width, apple.height, apple.alpha], [180, 180, false]);
  for (const size of [32, 48, 192]) {
    const iconPng = pngInfo(path.join(publicDir, `brand/icon-${size}.png`));
    assert.deepEqual([iconPng.width, iconPng.height], [size, size]);
  }
  const ico = fs.readFileSync(path.join(publicDir, "favicon.ico"));
  assert.equal(ico.readUInt16LE(2), 1, "favicon.ico is not an icon file");

  const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, "site.webmanifest"), "utf8"));
  assert.ok(manifest.icons.some((entry) => entry.purpose === "maskable"));
  for (const entry of manifest.icons) {
    const iconPng = pngInfo(path.join(publicDir, entry.src));
    assert.equal(`${iconPng.width}x${iconPng.height}`, entry.sizes, entry.src);
  }

  const pages = [
    ["website/index.html", "en", "en_US", "ar_AR"],
    ["website/ar/index.html", "ar", "ar_AR", "en_US"],
    ["website/legal/index.html", "en", "en_US", "ar_AR"],
    ["website/ar/legal/index.html", "ar", "ar_AR", "en_US"],
  ];
  for (const [file, lang, locale, alternate] of pages) {
    const html = fs.readFileSync(path.join(ROOT, file), "utf8");
    const meta = (key) =>
      html.match(new RegExp(`(?:property|name)="${key}"\\s+content="([^"]*)"`))?.[1];
    assert.equal(meta("og:image"), `%ICONS_ORIGIN%/og/saqr-icons-${lang}.png`, file);
    assert.equal(meta("twitter:image"), meta("og:image"), file);
    assert.equal(meta("twitter:card"), "summary_large_image", file);
    assert.equal(meta("og:locale"), locale, file);
    assert.equal(meta("og:locale:alternate"), alternate, file);
    for (const key of ["og:image:alt", "twitter:image:alt", "og:title", "og:description"]) {
      assert.ok(meta(key), `${file} has no ${key}`);
    }
    // Saqr Tech has no X account: no twitter:site or twitter:creator.
    assert.equal(meta("twitter:site"), undefined, file);
    assert.equal(meta("twitter:creator"), undefined, file);
    // Hosts come only from src/constants.ts.
    assert.ok(!html.includes("sqr.workers.dev"), `${file} writes a host`);
  }
});
