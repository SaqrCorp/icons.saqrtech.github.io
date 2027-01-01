// The catalogue site's shared Saqr Tech rules that a file can prove: search
// that forgives, Arabic names for every category, one icon count everywhere,
// copy without dashes or banned phrases, and stylesheets with 3:1 control
// edges, a focus ring that is never removed and logical properties only.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(".");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");

/** Loads a website module that has no imports, compiled from TypeScript. */
async function loadTs(file) {
  return import(pathToFileURL(path.join(ROOT, file)).href);
}

const icons = JSON.parse(read("metadata/icons.json"));
const categories = JSON.parse(read("metadata/categories.json"));

test("search forgives case, plurals, separators, Arabic letter forms and digits", async () => {
  const { matchesTerms, queryTerms, searchText } = await loadTs("website/src/search.ts");
  const find = (query, ...parts) => matchesTerms(searchText(parts), queryTerms(query));

  assert.ok(find("ARROW Down", "arrow-down"));
  assert.ok(find("arrow_down", "arrow-down"));
  assert.ok(find("down arrow", "arrow-down"), "word order does not matter");
  assert.ok(find("batteries", "battery-full"));
  assert.ok(find("boxes", "box"));
  assert.ok(find("arrows", "arrow-up"));
  assert.ok(!find("status", "stat"), "words ending in -us keep their s");
  assert.ok(!find("arrow left", "arrow-right"), "every word must match");

  // Arabic: hamza on alef, shadda and other marks, taa marbuta, alef maqsura.
  assert.ok(find("الاسهم", "الأسهم"));
  assert.ok(find("التنقل", "التنقّل"));
  assert.ok(find("الصحه", "الصحة والطب"));
  assert.ok(find("مستشفى", "مستشفي"));
  // Arabic-Indic and Eastern Arabic-Indic digits.
  assert.ok(find("dice ٣", "dice-3"));
  assert.ok(find("dice ۳", "dice-3"));
  assert.deepEqual(queryTerms("   "), []);
});

test("synonyms find icons by what they do, not only by their ID", async () => {
  const { matchesTerms, queryTerms, searchText } = await loadTs("website/src/search.ts");
  const { icons: synonyms } = JSON.parse(read("metadata/search-tags.json"));
  const ids = new Set(icons.map((ic) => ic.id));
  for (const id of Object.keys(synonyms))
    assert.ok(ids.has(id), `search-tags.json names ${id}, not an icon`);

  const byId = new Map(icons.map((ic) => [ic.id, ic]));
  const found = (query) =>
    icons
      .filter((ic) =>
        matchesTerms(
          searchText([ic.id, ic.name, ...ic.tags, ...(synonyms[ic.id] ?? [])]),
          queryTerms(query),
        ),
      )
      .map((ic) => ic.id);
  for (const [query, id] of [
    ["delete", "trash"],
    ["bin", "trash"],
    ["home", "house"],
    ["gear", "settings"],
    ["close", "x"],
    ["magnifying glass", "search"],
  ]) {
    assert.ok(byId.has(id), `${id} is an icon`);
    assert.ok(found(query).includes(id), `"${query}" finds ${id}`);
  }
});

test("Arabic words for common icons find them, and every English word finds an icon", async () => {
  const { expandTerms, foldWords, isExactId, matchesGroups, queryTerms, searchText } =
    await loadTs("website/src/search.ts");
  const { SEARCH_WORDS_AR } = await loadTs("website/src/i18n/search-words-ar.ts");
  const { icons: synonyms } = JSON.parse(read("metadata/search-tags.json"));
  const words = foldWords(SEARCH_WORDS_AR);
  const texts = icons.map((ic) => ({
    id: searchText([ic.id]),
    all: searchText([ic.id, ic.name, ic.category, ...ic.tags, ...(synonyms[ic.id] ?? [])]),
    raw: ic.id,
  }));
  const found = (query) => {
    const groups = expandTerms(queryTerms(query), words);
    return texts.filter((t) => matchesGroups(t.all, groups));
  };

  for (const key of Object.keys(SEARCH_WORDS_AR)) {
    assert.match(key, /^[\u0600-\u06ff]+$/, `${key} is one Arabic word`);
    assert.ok(found(key).length > 0, `«${key}» finds no icon`);
  }
  for (const [query, id] of [
    ["بحث", "search"],
    ["البحث", "search"],
    ["مستخدم", "user"],
    ["سهم يسار", "arrow-left"],
    ["سهم لليسار", "arrow-left"],
    ["إعدادات", "settings"],
    ["حذف", "trash"],
    ["الاعدادات", "settings"],
  ]) {
    const hits = found(query);
    assert.ok(
      hits.some((t) => t.raw === id),
      `«${query}» finds ${id}`,
    );
  }
  const groups = expandTerms(queryTerms("سهم يسار"), words);
  assert.ok(isExactId("arrow left", groups), "«سهم يسار» ranks arrow-left first");
  assert.ok(!isExactId("arrow left from line", groups));
  // A word that is not in the list still matches only itself.
  assert.deepEqual(expandTerms(["zzz"], words), [["zzz"]]);
});

test("the search is the first thing after the hero, and a tile copies its SVG in one click", () => {
  const shell = read("website/src/shell.ts");
  const order = ["${renderHero(", "${renderCatalogue(", "${renderSet(", "${renderGetStarted("].map(
    (call) => shell.indexOf(call),
  );
  assert.ok(
    order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])),
    "hero, catalogue, set, get started",
  );
  const hero = shell.slice(
    shell.indexOf("function renderHero"),
    shell.indexOf("function renderSet"),
  );
  assert.doesNotMatch(hero, /hero-showcase|hero-facts/, "the hero stays short");
  const main = read("website/src/main.ts");
  assert.match(main, /class="tile-copy"/);
  assert.match(main, /event\.shiftKey/);
  assert.match(main, /\(pointer: fine\)/, "focus moves to search only with a mouse");
});

test("every category has an Arabic name", async () => {
  const { CATEGORY_NAMES_AR } = await loadTs("website/src/i18n/categories.ts");
  assert.deepEqual(
    Object.keys(CATEGORY_NAMES_AR).sort(),
    categories.map((category) => category.id).sort(),
  );
  for (const [id, name] of Object.entries(CATEGORY_NAMES_AR)) {
    assert.match(name, /^[\u0600-\u06ff ]+$/, `${id} is not written in Arabic`);
  }
});

// Files that state the icon or category count in words.
const COUNT_FILES = [
  "README.md",
  "package.json",
  "website/index.html",
  "website/ar/index.html",
  "website/src/i18n/en.ts",
  "website/src/i18n/ar.ts",
  ...fs
    .readdirSync(path.join(ROOT, "packages"))
    .flatMap((pkg) => [`packages/${pkg}/package.json`, `packages/${pkg}/README.md`])
    .filter((file) => fs.existsSync(path.join(ROOT, file))),
];

test("one icon count and one category count on every page and package", () => {
  const total = icons.length;
  const western = total.toLocaleString("en-US");
  const arabic = total.toLocaleString("ar-EG");
  const categoryCount = categories.length;
  const arabicCategories = categoryCount.toLocaleString("ar-EG");
  for (const file of COUNT_FILES) {
    const text = read(file);
    for (const value of text.match(/\b\d{1,2},\d{3}\b/g) ?? []) {
      assert.equal(value, western, `${file} gives ${value} icons; metadata has ${western}`);
    }
    for (const value of text.match(/[٠-٩]{1,2}٬[٠-٩]{3}/g) ?? []) {
      assert.equal(value, arabic, `${file} gives ${value} icons; metadata has ${arabic}`);
    }
    for (const [, value] of text.matchAll(/\b(\d+) categories/g)) {
      assert.equal(Number(value), categoryCount, `${file} gives ${value} categories`);
    }
    for (const [, value] of text.matchAll(/([٠-٩]+) تصنيف/g)) {
      assert.equal(value, arabicCategories, `${file} gives ${value} categories`);
    }
  }
});

// Copy a visitor reads: the string catalogues, the pages and the READMEs.
const COPY_FILES = [
  "website/src/i18n/en.ts",
  "website/src/i18n/ar.ts",
  "website/src/i18n/categories.ts",
  "website/index.html",
  "website/ar/index.html",
  "website/legal/index.html",
  "website/ar/legal/index.html",
  "website/404.html",
  ...COUNT_FILES.filter((file) => file.endsWith(".md")),
];

// .github/CONTRIBUTING.md, "Phrases we never write".
const BANNED = [
  /\bseamless(ly)?\b/i,
  /\bempower/i,
  /\bunlock/i,
  /\belevate/i,
  /\b(designed to|built for|crafted for)\b/i,
  /\bwhether you('re| are)\b/i,
  /\bat its core\b/i,
  /\bnot just\b/i,
  /\bmore than just\b/i,
  /\byour \w+, your way\b/i,
  /\b(save time|work smarter|boost productivity|peace of mind|effortless|everything you need|all in one place|like never before)\b/i,
  /\b(meet|introducing|welcome to) \p{Lu}/u,
  /\bin today's world\b/i,
  /\b(powerful|cutting-edge|robust|intuitive|supercharge|harness|leverage|streamline|journey|dive in|next level|game-changing)\b/i,
  /بسلاسة|يمكّنك|أطلق العنان|ارتقِ ب|مصمَّم ل|صُمِّم خصيصًا|سواء كنت|في جوهره|ليس مجرد|بطريقتك|تجربة فريدة|بكل سهولة|كل ما تحتاجه|عالم من|اكتشف/,
];

test("copy has no em or en dash and no banned phrase", () => {
  for (const file of COPY_FILES) {
    const text = read(file);
    assert.doesNotMatch(text, /[\u2013\u2014]/, `${file} has an em or en dash`);
    for (const pattern of BANNED) {
      assert.doesNotMatch(text, pattern, `${file} matches ${pattern}`);
    }
  }
});

/** Hex values of each custom property in a rule block. */
function tokens(css, selector) {
  const block = css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
  return Object.fromEntries(
    Array.from(block.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})/gi), ([, k, v]) => [k, v]),
  );
}

function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const STYLESHEETS = ["website/src/styles/app.css", "website/src/styles/not-found.css"];

test("control edges are 3:1 against every surface, light and dark", () => {
  const css = read("website/src/styles/tokens.css");
  const light = tokens(css, ":root");
  const dark = { ...light, ...tokens(css, "html\\.dark") };
  for (const [theme, t] of [
    ["light", light],
    ["dark", dark],
  ]) {
    for (const surface of ["--bg", "--bg-elev", "--bg-muted"]) {
      const ratio = contrast(t["--line-strong"], t[surface]);
      assert.ok(ratio >= 3, `${theme} --line-strong on ${surface} is ${ratio.toFixed(2)}:1`);
    }
    const band = contrast(t["--band-ink-line"], t["--band-ink"]);
    assert.ok(band >= 3, `${theme} --band-ink-line on the band is ${band.toFixed(2)}:1`);
  }

  // Fields, chips and outlined buttons draw their edge with those tokens.
  const app = read("website/src/styles/app.css");
  for (const selector of ["btn-secondary", "chip", "color-input"]) {
    const rules = Array.from(app.matchAll(new RegExp(`^\\.${selector} \\{([^}]*)\\}`, "gm")));
    assert.ok(
      rules.some(([, body]) => /border(-color)?: (1px solid )?var\(--line-strong\)/.test(body)),
      `.${selector} has no --line-strong edge`,
    );
  }
  assert.match(
    app,
    /\.search-input,\s*\.category-select \{[^}]*border: 1px solid var\(--line-strong\)/,
  );
  assert.match(app, /\.band-ink \.btn-secondary \{\s*border-color: var\(--band-ink-line\)/);
});

test("stylesheets keep the focus ring, use logical properties and give Arabic room", () => {
  for (const file of STYLESHEETS) {
    const css = read(file);
    assert.doesNotMatch(css, /outline:\s*(none|0)\b/, `${file} removes the focus ring`);
    assert.doesNotMatch(
      css,
      /(?:^|[\s;{])(?:left|right|(?:margin|padding|border)-(?:left|right)|top|bottom)\s*:/m,
      `${file} uses a physical property`,
    );
    assert.doesNotMatch(css, /text-align:\s*(left|right)/, `${file} aligns physically`);
  }
  for (const file of STYLESHEETS) {
    // Owner decision, 15 December 2026: focus rings are 2 px everywhere.
    for (const [declaration] of read(file).matchAll(/outline(?:-width)?:[^;]*/g)) {
      assert.match(declaration, /^outline: 2px solid /, `${file}: ${declaration}`);
    }
  }
  const app = read("website/src/styles/app.css");
  assert.match(app, /:focus-visible \{\s*outline: 2px solid/);
  assert.match(app, /@media \(pointer: coarse\)/, "phone targets reach 44 px");

  const t = read("website/src/styles/tokens.css");
  const value = (name) => Number(t.match(new RegExp(`${name}:\\s*([\\d.]+)`))?.[1]);
  assert.ok(value("--leading-loose") >= 1.7 && value("--leading-loose") <= 1.8);
  assert.ok(value("--leading-ar-heading") >= 1.6);
});

test("the search shortcut reads the physical key and can be turned off", () => {
  const main = read("website/src/main.ts");
  assert.match(main, /e\.code === "Slash"/);
  assert.match(main, /state\.shortcutOn/);
  assert.match(read("website/src/shell.ts"), /id="shortcut-toggle"/);
});

/**
 * Western digits left in Arabic text once code-like parts are taken out:
 * placeholders, Latin words that hold a digit (WOFF2) and licence versions
 * (MIT, ISC). Owner decision, 1 January 2027: Arabic text uses Arabic-Indic
 * digits; code, addresses and version numbers keep Western ones.
 */
function westernDigits(text) {
  return (
    text
      .replace(/\{\w+\}/g, "")
      .replace(/\b(MIT|ISC) \d+(?:\.\d+)?/g, "")
      .replace(/[A-Za-z][\w.-]*/g, "")
      .match(/[0-9]+/g) ?? []
  );
}

test("Arabic strings use Arabic-Indic digits", async () => {
  const { ar } = await loadTs("website/src/i18n/ar.ts");
  for (const [key, value] of Object.entries(ar)) {
    assert.deepEqual(westernDigits(value), [], `ar.${key} has Western digits: ${value}`);
  }
  const notFound = read("website/404.html");
  const arabicBlock = notFound.slice(notFound.indexOf('lang="ar" dir="rtl"'));
  const text = arabicBlock.replace(/<[^>]*>/g, " ");
  assert.deepEqual(westernDigits(text), [], "the Arabic half of 404.html");
});

// Owner decision, 15 December 2026: trackers are «المتتبعات» and to block is
// «يحظر» (محظور، حظر) in every product, never «أدوات التتبع» or «يحجب».
const GLOSSARY_AVOID = [/أدوات التتب/, /حجب|محجوب/];

test("Arabic copy follows the shared glossary", () => {
  for (const file of [
    "website/src/i18n/ar.ts",
    "website/src/i18n/categories.ts",
    "website/ar/index.html",
    "website/ar/legal/index.html",
    "website/404.html",
  ]) {
    for (const pattern of GLOSSARY_AVOID) {
      assert.doesNotMatch(read(file), pattern, `${file} matches ${pattern}`);
    }
  }
});

/** The _headers file as { pattern: { lower-case name: value } }, comments skipped. */
function headerRules() {
  const rules = {};
  let current;
  for (const line of read("website/public/_headers").split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      current = rules[line.trim()] = {};
      continue;
    }
    const at = line.indexOf(":");
    current[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
  }
  return rules;
}

// SShield's baseline for Saqr Tech's own sites, checked daily by the watcher
// in SaqrCorp/SShield-Extended.
test("every response carries the security baseline, and the Worker's 301 the same headers", async () => {
  const rules = headerRules();
  const all = rules["/*"];
  assert.equal(all["strict-transport-security"], "max-age=31536000; includeSubDomains");
  assert.equal(all["x-content-type-options"], "nosniff");
  assert.equal(all["referrer-policy"], "strict-origin-when-cross-origin");
  assert.equal(all["x-frame-options"], "DENY");
  assert.equal(all["cross-origin-opener-policy"], "same-origin");
  for (const feature of ["camera=()", "microphone=()", "geolocation=()"]) {
    assert.ok(all["permissions-policy"].split(/,\s*/).includes(feature), feature);
  }
  for (const directive of [
    "object-src 'none'",
    "base-uri ",
    "form-action ",
    "frame-ancestors 'none'",
  ]) {
    assert.ok(all["content-security-policy"].includes(directive), directive);
  }
  // Other sites and apps load /generated/ (the CDN stylesheet, fonts, sprite):
  // never same-origin there, and nothing on every file.
  assert.equal(all["cross-origin-resource-policy"], undefined);
  assert.equal(rules["/generated/*"]["cross-origin-resource-policy"], "cross-origin");
  assert.equal(rules["/generated/fonts/*"]["access-control-allow-origin"], "*");
  assert.equal(rules["/assets/*"]["cross-origin-resource-policy"], "same-origin");

  const { SECURITY_HEADERS, movedTo } = await import("../worker/security-headers.mjs");
  assert.deepEqual(
    Object.fromEntries(Object.entries(SECURITY_HEADERS).map(([k, v]) => [k.toLowerCase(), v])),
    all,
  );
  const moved = movedTo("https://icons.example/ar/");
  assert.equal(moved.status, 301);
  assert.equal(moved.headers.get("location"), "https://icons.example/ar/");
  for (const [name, value] of Object.entries(all))
    assert.equal(moved.headers.get(name), value, name);
  assert.equal(moved.headers.get("cache-control"), "public, max-age=3600");
});

test("a bundle the build does not have answers 404 without the folder's immutable header", async () => {
  const { STATIC_PREFIX, MISSING_CACHE, missing, missingFile } = await import(
    "../worker/static-file.mjs"
  );
  assert.equal(STATIC_PREFIX, "/assets/");
  const page = new Response("not found", {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
  assert.equal(missing(page), true);
  assert.equal(missing(new Response("ok", { status: 200 })), false);
  const answer = missingFile(page);
  assert.equal(answer.status, 404);
  assert.equal(answer.headers.get("cache-control"), MISSING_CACHE);
  assert.equal(await answer.text(), "not found");
  // The site's own security headers, as on its 301, since _headers never sees this response.
  const { SECURITY_HEADERS } = await import("../worker/security-headers.mjs");
  for (const [name, value] of Object.entries(SECURITY_HEADERS))
    assert.equal(answer.headers.get(name), value, name);
});

test("a bundle on an old host is served as before, never moved", async () => {
  const { isStatic } = await import("../worker/static-file.mjs");
  assert.equal(isStatic(new Request("https://icons.old.example/assets/index-abc.js")), true);
  assert.equal(isStatic(new Request("https://icons.old.example/ar/")), false);
  assert.equal(isStatic(new Request("https://icons.example/generated/site.css")), false);
  // The Worker moves an old host only for a path the static folder does not own, so a file
  // keeps answering on every host as it did before (worker/index.js).
  const source = read("worker/index.js");
  const guard = source.indexOf("if (!staticFile)");
  const move = source.indexOf("moveFor(request, site)");
  assert.ok(guard !== -1 && guard < move, "moveFor runs only inside the static-file guard");
});

test("only a GET or HEAD on an old host moves, to the same path and query", async () => {
  const { moveFor } = await import("../worker/move.mjs");
  const site = { iconsOrigin: "https://icons.example", redirectHosts: ["icons.old.example"] };
  for (const method of ["GET", "HEAD"]) {
    const res = moveFor(new Request("https://icons.old.example/ar/?q=search", { method }), site);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), "https://icons.example/ar/?q=search");
    assert.equal(res.headers.get("cache-control"), "public, max-age=3600");
  }
  for (const method of ["POST", "PUT", "DELETE", "OPTIONS"]) {
    const res = moveFor(new Request("https://icons.old.example/ar/", { method }), site);
    assert.equal(res, null, method);
  }
  assert.equal(moveFor(new Request("https://icons.example/ar/"), site), null);
  assert.equal(moveFor(new Request("https://preview.icons.workers.dev/ar/"), site), null);
  const same = { iconsOrigin: "https://icons.example", redirectHosts: ["icons.example"] };
  assert.equal(moveFor(new Request("https://icons.example/"), same), null);
});

test("the IndexNow key file holds exactly its key, and the ping names the same key", () => {
  const files = fs
    .readdirSync(path.join(ROOT, "website/public"))
    .filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  assert.equal(files.length, 1, "one IndexNow key file in website/public");
  const key = files[0].slice(0, -".txt".length);
  // IndexNow compares the body with the key: no newline, no space.
  assert.equal(read(`website/public/${files[0]}`), key);
  const workflow = read(".github/workflows/indexnow.yml");
  assert.match(workflow, new RegExp(`INDEXNOW_KEY: ${key}\\n`));
  assert.ok(workflow.includes("https://api.indexnow.org/indexnow"));
  // After a successful Workers Build of main only, and never failing a run.
  assert.ok(workflow.includes("github.event.check_run.conclusion == 'success'"));
  assert.ok(workflow.includes("github.event.check_run.check_suite.head_branch == 'main'"));
  assert.ok(workflow.includes("continue-on-error: true"));
  assert.match(workflow, /Google does not use IndexNow/);
});
