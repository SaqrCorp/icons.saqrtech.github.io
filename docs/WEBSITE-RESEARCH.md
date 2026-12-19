# Website research: product pages, read 2026-12-14

What the public pages of large technology companies do, and what of it fits a catalogue of icons. Each page was
read on 2026-12-14 (its HTML: title, description, Open Graph and Twitter tags, heading outline, footer). Notes from
third-party write-ups are marked secondary. Nothing here copies another company's wording or pictures.

## Sources

| Page                                                                | What it does                                                                                                                                             |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| https://www.apple.com/macbook-air/                                  | The product name is the only headline; short section names follow, each with a line on what the person gets. The description is one sentence of facts.   |
| https://www.apple.com/safari/                                       | Name, one line, then named features with a measured claim and a footnote.                                                                                |
| https://www.apple.com/newsroom/                                     | Dated stories with a category and downloadable images; the footer groups links in columns.                                                               |
| https://stripe.com                                                  | One sentence on what it is, then sections by job; `twitter:card` is `summary_large_image`. Secondary: https://iter0.com/blog/stripe-homepage-decoded     |
| https://linear.app, https://linear.app/changelog                    | The product itself is the main picture; the changelog is dated entries with a picture each. Secondary: https://styles.refero.design, https://designmd.cc |
| https://vercel.com                                                  | A short headline, one primary and one secondary button. Secondary: https://designmunk.com, https://hero.gallery                                          |
| https://www.cloudflare.com, https://blog.cloudflare.com             | Proof is a number with its scope; the blog is dated posts; the footer groups links.                                                                      |
| https://brave.com, https://brave.com/download/                      | One download button for the visitor's platform, the others below it.                                                                                     |
| https://www.mozilla.org/en-US/firefox/new/                          | A headline on what the person gets, one download button, many `hreflang` alternates.                                                                     |
| https://proton.me, https://proton.me/mail                           | A dated count with its scope; footer columns where each product links its siblings.                                                                      |
| https://www.anthropic.com, https://openai.com, https://about.google | `twitter:image:alt` set; `about.google` describes the picture in it.                                                                                     |
| https://about.meta.com                                              | A one-line mission, then products, then news.                                                                                                            |
| https://www.microsoft.com/en-us                                     | Refused automated requests; not read.                                                                                                                    |

## What fits Saqr Icons

1. **The name is the headline.** The hero reads "Saqr Icons", then one line on what sets it apart from Lucide
   (a 1.75 stroke, square caps, mitered joins) and what a visitor can do (copy one SVG or download them all).
   The count sits in the facts row below.
2. **The set is the picture.** An icon set has no app screen to show, so the page draws 24 real icons from the
   sprite, the same files a visitor downloads, on hairline tiles. Since 2026-12-16 they sit with the facts after
   the catalogue, so the search is on the first screen ("Task first", `.github/CONTRIBUTING.md`;
   `docs/research/2026-12-16-task-first.md`).
3. **Numbers with a source.** Icon and category counts come from the catalogue the page loads
   (`metadata/icons.json`, `metadata/categories.json`); grid and stroke from the construction rules in
   `.github/CONTRIBUTING.md`; licences from `NOTICE`.
4. **One primary action.** The search, straight under the hero; downloading the ZIP is the one button in the
   hero, beside the licence. The source on GitHub is in the header and the footer. (Until 2026-12-16 the hero had
   a "Browse the catalogue" button that scrolled to the search.)
5. **A footer that links the family.** The Saqr Tech site's footer, column for column: the set's own links,
   then Products (Wasl and Sadim marked Beta, as the site marks them), Company and Legal, with hello@ and
   security@ under the description. Every address comes from `site.config.json`. The 404 page carries a short
   version. Updated 2026-12-15 against the Saqr Tech footer in SaqrCorp/saqrcorp.github.io
   (`src/components/Footer.astro`).
8. **A legal page of its own.** `/legal/` and `/ar/legal/` sum up the licences with a credit line to copy,
   what the website keeps in the browser, trademarks and security, the way lucide.dev/license states its
   licence on its own site (read 2026-12-15). The Saqr Tech privacy policy covers only the Saqr Tech site,
   so the catalogue cannot link to it as its own.
6. **Link cards per language.** Each page has its own title, a description of about 150 to 160 characters,
   `og:image` at 1200 x 630, `og:image:alt` and `twitter:image:alt`. No `twitter:site`: Saqr Tech has no X
   account.
7. **Calm copy.** No lines about languages, process or values; the set and its facts speak. The phrases the
   owner banned on 2026-12-14 are listed in `.github/CONTRIBUTING.md`.

## What does not fit

- **Newsroom and changelog rows.** The set has one release (1.0.0, `packages/saqr-icons/package.json`). Dated rows
  belong on the site once there are releases to date.
- **A platform download button.** Icons do not depend on the visitor's system; one ZIP serves everyone.
- **An npm install line.** `saqr-icons` is not on npm (https://registry.npmjs.org/saqr-icons answered 404 on
  2026-12-14), so the page shows no install command until a release is published.
- **A customer count.** No measured count of users exists, so none is shown.
