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
2. **The set is the picture.** An icon set has no app screen to show, so the hero draws 24 real icons from the
   sprite, the same files a visitor downloads, on hairline tiles.
3. **Numbers with a source.** Icon and category counts come from the catalogue the page loads
   (`metadata/icons.json`, `metadata/categories.json`); grid and stroke from the construction rules in
   `.github/CONTRIBUTING.md`; licences from `NOTICE`.
4. **One primary action.** Browse the catalogue; downloading the ZIP is the secondary button; the source on
   GitHub is a text link.
5. **A footer that links the family.** Products (Wasl, Nour, Sadim, SShield) and Saqr Tech (site, research,
   contact), from `site.config.json`, on the catalogue and on the 404 page.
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
