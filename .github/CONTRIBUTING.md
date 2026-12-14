# Contributing to Saqr Icons

Thank you for contributing to **Saqr Icons** by **Saqr Tech**.

## Canonical Source Rule

All icons live in `icons/outline/<id>.svg` and are indexed in `metadata/icons.json`, `metadata/categories.json`, `metadata/tags.json`, and `metadata/codepoints.json`.

**Never hand-edit generated files** in `packages/*/src/generated/`, `fonts/`, or `website/public/generated/`. Always edit the canonical source and run the pipeline.

## Adding or Updating an Icon

1. Create `icons/outline/<id>.svg` using kebab-case `[a-z0-9-]+`:
   - `viewBox="0 0 24 24"`, `width="24"`, `height="24"`
   - `fill="none"`, `stroke="currentColor"`, `stroke-width="1.75"`, `stroke-linecap="square"`, `stroke-linejoin="miter"`
   - No `<script>`, no `on*` event handlers, no external URLs, no raster `<image>` elements.
2. Add the matching record to `metadata/icons.json` and assign an unused PUA codepoint (`0xE001+`) in `metadata/codepoints.json` (**never** reassign an existing codepoint).
3. Run the full verification suite:
   ```bash
   pnpm validate
   pnpm lint
   pnpm build
   pnpm test
   ```

## Site copy

Copy on the catalogue (`website/src/i18n/en.ts` and `ar.ts`, the HTML pages, the link cards) is written in English and Arabic, each natively, and both say the same facts.

Owner rule, 2026-12-14: the site lets the set speak for itself.

- No line that sells language support. The pages exist in both languages and never talk about it.
- No line about how Saqr Tech works, what it learns or what it values.
- No internal facts: budgets, hosting or free-tier details, the missing domain, planning status, internal versions, notes for contributors or agents.
- The product name is the headline, one short line says what it does for the person, then named features and real numbers with a source in this repository.
- No hype words, no exclamation marks, no em or en dashes.
- No React, Svelte or npm install lines on the site while those packages are not on npm.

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

| Instead of | Write |
| --- | --- |
| "2,055 interface icons on one grid and one stroke, ready for your app." | "Lucide's icons with a 1.75 stroke, square ends and sharp corners. Copy one as SVG or download them all." |
| "Every icon as a standalone SVG. For design tools, apps and build pipelines." | "Every icon as its own SVG file, in one ZIP with the metadata and license files." |
| "Saqr Icons: 2,055 interface icons by Saqr Tech..." | "2,055 outline icons in 38 categories, based on Lucide, with a 1.75 stroke and square ends." |
| «٢٬٠٥٥ أيقونة للواجهات، على شبكةٍ واحدة وخطٍّ واحد، جاهزةٌ لتطبيقك.» | «أيقونات Lucide بخطٍّ سُمكه ١٫٧٥، أطرافه مربّعة وزواياه حادّة.» |
