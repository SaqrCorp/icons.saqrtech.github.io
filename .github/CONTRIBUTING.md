# Contributing to Saqr Icons

Thank you for contributing to **Saqr Icons** by **Saqr Tech**.

## Canonical Source Rule

All icons live in `icons/outline/<id>.svg` and are indexed in `metadata/icons.json`, `metadata/categories.json`, `metadata/tags.json`, and `metadata/codepoints.json`. `metadata/search-tags.json` holds the search synonyms ("delete" finds trash), taken from Lucide's tags.

**Never hand-edit generated files** in `packages/*/src/generated/`, `fonts/`, or `website/public/generated/`. Always edit the canonical source and run the pipeline.

## Adding or Updating an Icon

1. Create `icons/outline/<id>.svg` using kebab-case `[a-z0-9-]+`:
   - `viewBox="0 0 24 24"`, `width="24"`, `height="24"`
   - `fill="none"`, `stroke="currentColor"`, `stroke-width="1.75"`, `stroke-linecap="square"`, `stroke-linejoin="miter"`
   - No `<script>`, no `on*` event handlers, no external URLs, no raster `<image>` elements.
2. Add the matching record to `metadata/icons.json` and assign an unused PUA codepoint (`0xE001+`) in `metadata/codepoints.json` (**never** reassign an existing codepoint). List the words people search for in `metadata/search-tags.json`.
3. Run the full verification suite:

   ```bash
   pnpm validate
   pnpm lint
   pnpm build
   pnpm test
   ```

## Task first (owner, 16 December 2026)

Karim, in his words: "users usually don't care about content more than getting their stuff done; they don't care
what you say about your product, they want their stuff done." He made it an important rule for this site and for
every Saqr Tech product, and asked that what users say about services like this one be applied too
(`docs/research/2026-12-16-task-first.md`).

- People come to get an icon, not to read about the set. The first screen does the main task: the search sits
  right under a short hero on a phone (390 x 844) and a laptop (1280 x 800), and takes the typing at once when a
  mouse is in use.
- Every change removes steps, never adds them. No account before a result. Limits are shown before the person
  starts: the licence is in the hero. Once an icon is found, copying its SVG is one click (the button on its tile, or
  Shift with a click or Enter), and the tile says it was copied.
- Text on the catalogue is instructions and results, never selling. Facts about the set come after the catalogue.
- Judge a change by steps and seconds from landing to done, measured at both sizes in both languages, and put the
  numbers in the pull request.

## Site copy

Copy on the catalogue (`website/src/i18n/en.ts` and `ar.ts`, the HTML pages, the link cards) is written in English and Arabic, each natively, and both say the same facts.

Owner rule, 2026-12-14: the site lets the set speak for itself.

- No line that sells language support. The pages exist in both languages and never talk about it.
- Never sell the site by its languages or by being free (owner, 2026-12-16), in English or Arabic: no "bilingual", "in Arabic and English", "free", "free to use", "no cost" or "royalty-free", no «ثنائي اللغة», «بالعربية والإنجليزية», «مجاني» or «بلا مقابل». Say what the set gives instead: the count, the formats, the licence by name, how to copy or install. The legal page may state the licences and what they permit, since that is licence text.
- No line about how Saqr Tech works, what it learns or what it values.
- No internal facts: budgets, hosting or free-tier details, the missing domain, planning status, internal versions, notes for contributors or agents.
- The product name is the headline, one short line says what it does for the person, then named features and real numbers with a source in this repository.
- No hype words, no exclamation marks, no em or en dashes.
- No React, Svelte or npm install lines on the site while those packages are not on npm.
- The legal page (`website/src/legal.ts`, strings `legal*` in `en.ts` and `ar.ts`) sums up `NOTICE`,
  `docs/TRADEMARKS.md` and `.github/SECURITY.md`, and lists what the site keeps in local storage. Change it in the
  same pull request as any of those, or as a new stored value, and move `LEGAL_UPDATED`.

## Phrases we never write (owner, 14 December 2026)

Generic, machine-sounding copy is out. Every line says one thing only this product does, or a fact a reader can
check. Short sentences, plain words, written the way a person would say it. If a line could sit on any other
product's page, cut it or replace it with a fact.

Never write these, in any form:

- "seamless", "seamlessly"
- "empower", "unlock", "elevate"
- "designed to", "built for", "crafted for"
- "whether you're ... or ..."
- "at its core"
- "not just X, but Y", "more than just X"
- three adjectives in a row ("fast, simple and secure")
- rhetorical questions ("Tired of slow search?")
- "your X, your way"
- vague benefit claims: "save time", "work smarter", "boost productivity", "peace of mind", "effortless",
  "everything you need", "all in one place", "like never before"
- filler intros: "Meet X", "Introducing X", "Welcome to X", "In today's world"
- colon-led taglines ("Wasl: your AI companion")
- the usual tells: "powerful", "cutting-edge", "robust", "intuitive", "supercharge", "harness", "leverage",
  "streamline", "transform", "journey", "dive in", "next level", "game-changing"

Arabic, the same spirit, written natively, never translated from the English: no «بسلاسة», «يمكّنك», «أطلق العنان»,
«ارتقِ بـ», «مصمَّم لـ» or «صُمِّم خصيصًا», «سواء كنت ... أو ...», «في جوهره», «ليس مجرد ... بل», «بطريقتك»,
«تجربة فريدة», «بكل سهولة», «كل ما تحتاجه», «عالم من», «اكتشف», «قوي» as praise, rhetorical questions or three
adjectives in a row.

| Instead of                                                                    | Write                                                                                                     |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| "2,055 interface icons on one grid and one stroke, ready for your app."       | "Lucide's icons with a 1.75 stroke, square ends and sharp corners. Copy one as SVG or download them all." |
| "Every icon as a standalone SVG. For design tools, apps and build pipelines." | "Every icon as its own SVG file, in one ZIP with the metadata and license files."                         |
| "Saqr Icons: 2,055 interface icons by Saqr Tech..."                           | "2,055 outline icons in 38 categories, based on Lucide, with a 1.75 stroke and square ends."              |
| «٢٬٠٥٥ أيقونة للواجهات، على شبكةٍ واحدة وخطٍّ واحد، جاهزةٌ لتطبيقك.»              | «أيقونات Lucide بخطٍّ سُمكه ١٫٧٥، أطرافه مربّعة وزواياه حادّة.»                                                |

## Owner decisions, 15 December 2026

Decided by Karim for every Saqr Tech product, on the shared rules in SaqrCorp/Wasl `docs/UI_PRINCIPLES.md`.
`tests/website.test.mjs` and `tests/icons.test.mjs` hold this site to them.

- **Digits (S15).** Arabic pages and Arabic interface text use Arabic-Indic digits (١٢٣, with «٬» and «٫»).
  Western digits stay in code, addresses, version numbers (CC BY 4.0, WOFF2), phone numbers and wherever a test or
  standard requires them. On this site `formatNumber` in `website/src/shell.ts` writes every number a reader sees.
- **Arabic glossary (S14).** "Trackers" is «المتتبعات», never «أدوات التتبع». "Block" is «يحظر», with its forms
  «محظور» and «حظر», never «يحجب» (owner correction, same day). The catalogue uses neither word today.
- **Focus (S2).** Focus rings are 2 px on every control.
- **Wasl copy.** Wasl keeps "Welcome to Wasl", "How can we help?" and "Still need help?". That decision is Wasl's;
  this site's phrase list above is unchanged.
