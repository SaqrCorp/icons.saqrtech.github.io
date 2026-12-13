import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = path.resolve(".");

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
});
