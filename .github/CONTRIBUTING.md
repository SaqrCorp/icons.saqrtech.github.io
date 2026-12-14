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
