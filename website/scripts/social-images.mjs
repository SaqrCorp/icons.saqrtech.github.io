// Renders the link preview cards and the site icons into website/public.
//
// Run by hand after a change to the copy, the mark or the icon count, then
// commit the PNG files it writes. It is not part of the build: it drives
// Playwright's Chromium (for text shaping, including joined Arabic letters)
// and sharp (for palette compression), and neither is a dependency of this
// repository. Install both in a folder outside the repository and point
// SOCIAL_TOOLS_DIR at it:
//
//   npm install --prefix /tmp/social-tools playwright@1.61.1 sharp@0.34.5
//   npx --prefix /tmp/social-tools playwright install chromium
//   pnpm install   # the fonts come from website/node_modules
//   SOCIAL_TOOLS_DIR=/tmp/social-tools node website/scripts/social-images.mjs
//
// Pass --github <file.png> to also write the 1280x640 GitHub social preview
// (uploaded by hand in the repository settings, not committed).
//
// Node 22.18 or later reads the TypeScript string tables directly.

import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBSITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT_DIR = path.resolve(WEBSITE_DIR, "..");
const PUBLIC_DIR = path.join(WEBSITE_DIR, "public");
const FONT_DIR = path.join(WEBSITE_DIR, "node_modules");

const toolsDir = process.env.SOCIAL_TOOLS_DIR;
if (!toolsDir) {
  console.error("Set SOCIAL_TOOLS_DIR to a folder with playwright and sharp installed.");
  process.exit(1);
}
const requireTool = createRequire(path.join(path.resolve(toolsDir), "package.json"));
const { chromium } = requireTool("playwright");
const sharp = requireTool("sharp");

const { en } = await import(path.join(WEBSITE_DIR, "src/i18n/en.ts"));
const { ar } = await import(path.join(WEBSITE_DIR, "src/i18n/ar.ts"));
const categories = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, "metadata/categories.json"), "utf8"),
);

// Mirrors src/styles/tokens.css (signal gold, deep ink, the ink band text).
const INK = "#14171d";
const GOLD = "#daa842";
const WHITE = "#ffffff";
const MUTED = "#aab1bd";
const RULE = "rgba(255, 255, 255, 0.14)";

/** Icons shown on the cards, drawn from icons/outline; two sit on gold tiles. */
const GRID_ICONS = [
  "search",
  "house",
  "settings",
  "bell",
  "heart",
  "map-pin",
  "languages",
  "calendar",
  "camera",
  "cloud",
  "code",
  "download",
  "file-text",
  "folder",
  "globe",
  "image",
  "lock",
  "mail",
  "message-circle",
  "moon",
  "package",
  "layers",
  "star",
  "user",
  "sun",
];
const GOLD_TILES = new Set(["languages", "folder"]);

const fontUrl = (file) =>
  `data:font/woff2;base64,${fs.readFileSync(path.join(FONT_DIR, file)).toString("base64")}`;

const FONT_CSS = `
@font-face { font-family: "Space Grotesk Variable"; font-weight: 300 700;
  src: url(${fontUrl("@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Inter Variable"; font-weight: 100 900;
  src: url(${fontUrl("@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")}) format("woff2"); }
@font-face { font-family: "IBM Plex Sans Arabic"; font-weight: 400;
  src: url(${fontUrl("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2")}) format("woff2");
  unicode-range: U+0600-06FF, U+0750-077F, U+0870-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41; }
@font-face { font-family: "IBM Plex Sans Arabic"; font-weight: 700;
  src: url(${fontUrl("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2")}) format("woff2");
  unicode-range: U+0600-06FF, U+0750-077F, U+0870-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41; }
@font-face { font-family: "IBM Plex Sans Arabic"; font-weight: 400;
  src: url(${fontUrl("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-400-normal.woff2")}) format("woff2"); }
@font-face { font-family: "IBM Plex Sans Arabic"; font-weight: 700;
  src: url(${fontUrl("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-700-normal.woff2")}) format("woff2"); }
`;

function iconBody(id) {
  const svg = fs.readFileSync(path.join(ROOT_DIR, "icons/outline", `${id}.svg`), "utf8");
  const match = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  if (!match) throw new Error(`Cannot read icons/outline/${id}.svg`);
  return match[1];
}

/** The icon exactly as the catalogue draws it: 24 grid, 1.75 stroke, square caps. */
function iconSvg(id, size, color) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter">${iconBody(id)}</svg>`;
}

/** The Saqr falcon from public/saqr-falcon.svg, recoloured if asked. */
const FALCON_SVG = fs.readFileSync(path.join(PUBLIC_DIR, "saqr-falcon.svg"), "utf8");
function falcon(width, color = GOLD) {
  const height = Math.round((width * 410) / 450);
  return FALCON_SVG.replace("<svg ", `<svg width="${width}" height="${height}" `).replaceAll(
    GOLD.toUpperCase(),
    color,
  );
}

const escapeHtml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Card copy, all from the site's string tables. */
function copyFor(dict, lang) {
  // A narrow no-break space after a waw joined to a Latin name ("وSvelte"):
  // drawn right to left, the waw otherwise touches the Latin word and reads as
  // one word ("Svelteg").
  const formats = dict.cardLine.replace(/\u0648(?=[A-Za-z])/g, "\u0648\u202F");
  const number = (value) => value.toLocaleString(lang === "ar" ? "ar-EG" : "en-US");
  return {
    lang,
    dir: lang === "ar" ? "rtl" : "ltr",
    name: dict.productName,
    company: dict.navSaqrTech,
    headline: dict.cardHeadline,
    line: formats,
    facts: [
      // The card sets each label over its value, so it takes the heading form
      // ("التصنيفات"), not the hero's counted form ("٣٨ تصنيفًا").
      [dict.categoryLabel, number(categories.length)],
      [dict.factGrid, dict.factGridValue],
      [dict.factStroke, dict.factStrokeValue],
    ],
  };
}

function cardHtml(copy, width, height) {
  const isAr = copy.lang === "ar";
  const scale = Math.min(width / 1200, height / 630);
  const px = (value) => `${Math.round(value * scale)}px`;
  const cell = 84 * scale;
  const tiles = GRID_ICONS.map((id) => {
    const gold = GOLD_TILES.has(id);
    return `<div class="tile${gold ? " gold" : ""}">${iconSvg(id, Math.round(40 * scale), gold ? INK : WHITE)}</div>`;
  }).join("");
  // Arabic facts read value then label ("٣٨ تصنيفًا"), as on the site's hero.
  const facts = copy.facts
    .map(
      ([label, value]) =>
        // Short vowel marks are dropped from the small labels: at 20 px a damma
        // over sin reads as the dots of shin ("سُمك" looked like "شمك").
        `<div class="fact"><span class="fact-value">${escapeHtml(value)}</span><span class="fact-label">${escapeHtml(label.replace(/[\u064B-\u0652]/g, ""))}</span></div>`,
    )
    .join("");
  return `<!doctype html>
<html lang="${copy.lang}" dir="${copy.dir}">
<head><meta charset="utf-8"><style>
${FONT_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${width}px; height: ${height}px; overflow: hidden; }
body {
  background: ${INK}; color: ${WHITE};
  font-family: ${isAr ? '"IBM Plex Sans Arabic"' : '"Inter Variable"'}, sans-serif;
  display: flex; align-items: center; justify-content: space-between;
  padding: ${px(80)} ${px(80)};
  gap: ${px(60)};
}
.text { flex: 1; display: flex; flex-direction: column; justify-content: space-between; align-self: stretch; }
.brand { display: flex; align-items: center; gap: ${px(18)}; }
.brand-name { font-family: ${isAr ? '"IBM Plex Sans Arabic"' : '"Space Grotesk Variable"'}; font-weight: 700;
  font-size: ${px(32)}; line-height: 1; letter-spacing: ${isAr ? "0" : "-0.01em"}; }
.brand-company { color: ${MUTED}; font-size: ${px(22)}; line-height: 1;
  padding-inline-start: ${px(18)}; border-inline-start: 1px solid ${RULE}; }
h1 { font-family: ${isAr ? '"IBM Plex Sans Arabic"' : '"Space Grotesk Variable"'}; font-weight: 700;
  font-size: ${px(isAr ? 56 : 64)}; line-height: ${isAr ? 1.25 : 1.04};
  text-wrap: balance;
  letter-spacing: ${isAr ? "0" : "-0.035em"}; }
.line { margin-block-start: ${px(20)}; color: ${MUTED}; font-size: ${px(24)}; line-height: 1.45; text-wrap: balance; }
.facts { display: flex; gap: ${px(44)}; padding-block-start: ${px(22)}; border-block-start: 1px solid ${RULE}; }
.fact { display: flex; flex-direction: column-reverse; gap: ${px(2)}; }
.fact-label { color: ${MUTED}; font-size: ${px(18)}; line-height: 1.3; }
.fact-value { font-family: ${isAr ? '"IBM Plex Sans Arabic"' : '"Space Grotesk Variable"'}; font-weight: 700;
  font-size: ${px(28)}; line-height: 1.2; letter-spacing: ${isAr ? "0" : "-0.02em"}; }
.grid { display: grid; grid-template-columns: repeat(5, ${cell}px); grid-auto-rows: ${cell}px;
  border-block-start: 1px solid ${RULE}; border-inline-start: 1px solid ${RULE}; flex: none; }
.tile { display: flex; align-items: center; justify-content: center;
  border-block-end: 1px solid ${RULE}; border-inline-end: 1px solid ${RULE}; }
.tile.gold { background: ${GOLD}; }
</style></head>
<body>
  <div class="text">
    <div class="brand">${falcon(Math.round(60 * scale))}<span class="brand-name">${escapeHtml(copy.name)}</span><span class="brand-company">${escapeHtml(copy.company)}</span></div>
    <div>
      <h1>${escapeHtml(copy.headline)}</h1>
      <p class="line">${escapeHtml(copy.line)}</p>
    </div>
    <div class="facts">${facts}</div>
  </div>
  <div class="grid" aria-hidden="true">${tiles}</div>
</body></html>`;
}

/** A square app icon: the gold falcon on an ink tile, opaque. */
function appIconHtml(size, markShare) {
  return `<!doctype html><html><head><style>
* { margin: 0; } html, body { width: ${size}px; height: ${size}px; overflow: hidden; }
body { background: ${INK}; display: flex; align-items: center; justify-content: center; }
svg { display: block; }
</style></head><body>${falcon(Math.round(size * markShare))}</body></html>`;
}

async function render(browser, html, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: "png" });
  await page.close();
  return png;
}

/** Palette PNG: the cards use a handful of flat colours, so 256 is plenty. */
async function compress(png, colours = 256) {
  return sharp(png)
    .png({ palette: true, colours, quality: 100, dither: 0.6, effort: 10, compressionLevel: 9 })
    .toBuffer();
}

/** A .ico file holding PNG images (supported by every current browser). */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.png)]);
}

function write(relative, data) {
  const file = path.join(PUBLIC_DIR, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  console.log(`${relative}  ${data.length.toLocaleString("en-US")} bytes`);
}

const githubIndex = process.argv.indexOf("--github");
const githubOut = githubIndex > -1 ? process.argv[githubIndex + 1] : undefined;

const browser = await chromium.launch();
try {
  for (const [lang, dict] of [
    ["en", en],
    ["ar", ar],
  ]) {
    const png = await render(browser, cardHtml(copyFor(dict, lang), 1200, 630), 1200, 630);
    write(`og/saqr-icons-${lang}.png`, await compress(png));
  }

  // Share of the tile the falcon spans. The maskable icon keeps the mark
  // inside the central 80% circle that launchers may crop to.
  const icons = [
    ["brand/icon-32.png", 32, 0.78],
    ["brand/icon-48.png", 48, 0.76],
    ["brand/icon-192.png", 192, 0.66],
    ["brand/icon-512.png", 512, 0.66],
    ["brand/icon-maskable-512.png", 512, 0.52],
    ["apple-touch-icon.png", 180, 0.62],
  ];
  for (const [file, size, share] of icons) {
    write(file, await compress(await render(browser, appIconHtml(size, share), size, size)));
  }
  const icoImages = [];
  for (const size of [16, 32, 48]) {
    const png = await render(browser, appIconHtml(size, size === 16 ? 0.84 : 0.78), size, size);
    icoImages.push({ size, png: await compress(png) });
  }
  write("favicon.ico", ico(icoImages));

  if (githubOut) {
    const png = await render(browser, cardHtml(copyFor(en, "en"), 1280, 640), 1280, 640);
    const out = await compress(png);
    fs.writeFileSync(githubOut, out);
    console.log(`${githubOut}  ${out.length.toLocaleString("en-US")} bytes`);
  }
} finally {
  await browser.close();
}
