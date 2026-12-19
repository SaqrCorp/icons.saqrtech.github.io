<p align="center">
  <a href="https://icons.saqrcorp.tech/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="website/public/brand/lockup-reversed.svg">
      <img src="website/public/brand/lockup.svg" alt="Saqr Tech" width="180">
    </picture>
  </a>
</p>

<h1 align="center">Saqr Icons</h1>

<p align="center">
  Saqr Icons is a set of 2,055 open source interface icons published by Saqr Tech, based on Lucide.<br>
  Each icon is drawn on a 24 × 24 grid with a 1.75 stroke, square caps and mitered joins.<br>
  It comes as SVG files, a ZIP archive, an SVG sprite and a CSS icon font.
</p>

<p align="center">
  <a href="https://icons.saqrcorp.tech/"><strong>Browse the catalogue</strong></a> ·
  <a href="https://icons.saqrcorp.tech/generated/saqr-icons-all.zip">Download all SVGs</a> ·
  <a href="https://saqrcorp.tech/">Saqr Tech</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/preview-dark.svg">
    <img src=".github/assets/preview-light.svg" alt="A sample of 36 Saqr Icons" width="720">
  </picture>
</p>

## The icon set

|         |                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------- |
| Icons   | 2,055 in 38 categories                                                                            |
| Grid    | `viewBox="0 0 24 24"`                                                                             |
| Stroke  | 1.75, square caps, mitered joins, `currentColor`                                                  |
| Formats | SVG files, ZIP archive, SVG sprite, CSS icon font (WOFF2, WOFF, TTF)                              |
| Origin  | A restyled derivative of [Lucide](https://lucide.dev/)                                            |
| License | Icons ISC (Lucide) and MIT (Feather), Saqr Tech changes CC BY 4.0, code MIT ([details](#license)) |

Icon IDs are kebab-case and match the file names, for example `search`, `map-pin` or `file-text`. Find any icon in the [catalogue](https://icons.saqrcorp.tech/), where you can preview its size, stroke and color and copy the SVG or a usage snippet.

## Quick start

### CSS stylesheet from the CDN

Add the stylesheet once in your page's `<head>`, then place icons by class. The icon ID follows `saqr-icon-`:

```html
<link rel="stylesheet" href="https://icons.saqrcorp.tech/generated/saqr-icons.css">

<i class="saqr-icon saqr-icon-search" aria-hidden="true"></i>
```

The same classes work in React (`className`) and Svelte once the stylesheet is in your app shell. Icons inherit the surrounding text color and font size.

### SVG files

Download the archive and extract it into your app's static assets, for example `public/saqr-icons/`. It holds every icon under `svg/outline/`, the metadata, and the license files.

```bash
curl -L "https://icons.saqrcorp.tech/generated/saqr-icons-all.zip" -o saqr-icons-all.zip
```

```html
<img src="/saqr-icons/svg/outline/search.svg" alt="Search" width="24" height="24">
```

An icon loaded through `<img>` does not inherit `currentColor`. Inline the SVG markup, or use the CSS classes, when the stroke color has to follow your styles.

### SVG sprite

[saqr-sprite.svg](https://icons.saqrcorp.tech/generated/saqr-sprite.svg) holds every icon as a `<symbol>` with the ID `saqr-<icon-id>`. Browsers only follow `<use>` to a file on the same origin, so serve the sprite from your own site:

```html
<svg width="24" height="24" aria-hidden="true">
  <use href="/saqr-sprite.svg#saqr-search"></use>
</svg>
```

### Packages

`packages/` holds `@saqr-tech/icons` (SVG files, metadata and an SVG renderer), React and Svelte components, and `saqr-icons`, a map from icon ID to SVG markup. None of them is on npm. Each README says how to build its tarball with `pnpm --filter <name> pack` and install that file: [core](packages/core/README.md), [React](packages/react/README.md), [Svelte](packages/svelte/README.md), [saqr-icons](packages/saqr-icons/README.md). [docs/USAGE.md](docs/USAGE.md) has examples.

## Use offline

The CDN stylesheet loads its font from the internet. To serve the CSS classes from your own app, download these files and keep this structure, because the stylesheet uses relative font paths:

```text
public/
└── generated/
    ├── saqr-icons.css
    └── fonts/
        ├── saqr-icons.woff2
        ├── saqr-icons.woff
        └── saqr-icons.ttf
```

Files: [saqr-icons.css](https://icons.saqrcorp.tech/generated/saqr-icons.css) · [WOFF2](https://icons.saqrcorp.tech/generated/fonts/saqr-icons.woff2) · [WOFF](https://icons.saqrcorp.tech/generated/fonts/saqr-icons.woff) · [TTF](https://icons.saqrcorp.tech/generated/fonts/saqr-icons.ttf)

```html
<link rel="stylesheet" href="/generated/saqr-icons.css">
```

## Accessibility

Icon font glyphs and decorative SVGs carry no meaning for screen readers. Hide them with `aria-hidden="true"` and give the control a visible or visually hidden label:

```html
<button type="button">
  <i class="saqr-icon saqr-icon-search" aria-hidden="true"></i>
  <span>Search</span>
</button>
```

For an icon-only button, put the label on the button (`aria-label="Search"`). For a meaningful `<img>`, write descriptive `alt` text; for a decorative one, use `alt=""`.

## Repository layout

```text
icons/outline/    Canonical SVG sources, one file per icon (the source of truth)
metadata/         Icon records, categories, tags and font codepoints
packages/         @saqr-tech/icons (core), icons-react, icons-svelte and saqr-icons (SVG strings)
website/          The catalogue at icons.saqrcorp.tech and its legal page, /legal/ (Vite, TypeScript)
worker/           The Worker script that serves the catalogue's two pages
site.config.json  The one place for the catalogue's address, the contact email, the operator's name and the Saqr Tech product links
scripts/          Validation, SVG optimization, font and archive builds
tests/            Node test suite for sources and build outputs
docs/             Usage, licensing, trademarks, releases, dependencies, the domain launch runbook, handover, website research, dated user research (research/)
.github/          CI workflow, contributing, security and conduct policies, issue and pull request templates, README assets
```

Fonts, archives, package sources under `src/generated/` and `website/public/generated/` are build outputs. They are not committed; edit the SVGs and metadata instead.

## Development

Requires Node.js 22.13 or later and pnpm 11 (the version is pinned in `package.json`).

```bash
pnpm install
pnpm build      # validate icons, then build packages, fonts, archives and the website
pnpm test
```

| Command                                | What it does                                                     |
| -------------------------------------- | ---------------------------------------------------------------- |
| `pnpm validate`                        | Checks every SVG against the construction rules and the metadata |
| `pnpm optimize`                        | Writes SVGO-optimized copies of the icons to `dist/optimized/`   |
| `pnpm build`                           | Full build: validation, packages, fonts, archives and website    |
| `pnpm build:website`                   | Fonts, archives and the catalogue only                           |
| `pnpm --filter saqr-icons-website dev` | Runs the catalogue locally with Vite                             |
| `pnpm lint`                            | Biome lint and format check                                      |
| `pnpm typecheck`                       | TypeScript checks for the packages and the website               |
| `pnpm test`                            | Node test suite                                                  |
| `pnpm deploy:worker`                   | Deploys `website/dist` to the Cloudflare Worker                  |

Deployment and versioning are covered in [docs/RELEASES.md](docs/RELEASES.md), and moving to a custom domain in [docs/LAUNCH-RUNBOOK.md](docs/LAUNCH-RUNBOOK.md).

## Contributing

To add or change an icon, edit `icons/outline/<id>.svg` and its metadata, then run the checks above. The construction rules, the steps and the rules for the site's copy are in [CONTRIBUTING.md](.github/CONTRIBUTING.md).

Report a security problem privately as described in [SECURITY.md](.github/SECURITY.md), never in a public issue. Everyone taking part follows the [Code of Conduct](.github/CODE_OF_CONDUCT.md).

## License

- **Icon files** are derived from [Lucide](https://lucide.dev/) and remain under Lucide's ISC license. The icons Lucide took from [Feather](https://feathericons.com/) also remain under Feather's MIT license. Both notices are in [LICENSE-LUCIDE](LICENSE-LUCIDE).
- **Saqr Tech's own work**, its changes to those files and any icon it draws itself, is licensed under [CC BY 4.0](LICENSE-CC-BY-4.0). CC BY 4.0 does not replace the ISC and MIT terms, so the set as a whole is not CC BY 4.0.
- **Code** (packages, website and scripts) is licensed under the [MIT License](LICENSE-MIT).
- **Saqr Tech names and logos** are not covered by these licenses; see [docs/TRADEMARKS.md](docs/TRADEMARKS.md).

When you redistribute the icons, keep `LICENSE-LUCIDE` and `NOTICE` with them and credit both projects, for example:

> Icons by [Saqr Icons](https://icons.saqrcorp.tech/), based on [Lucide](https://lucide.dev/) and [Feather](https://feathericons.com/). Licensed under ISC, MIT and CC BY 4.0.

More in [NOTICE](NOTICE), [docs/LICENSING.md](docs/LICENSING.md) and on the catalogue's [legal page](https://icons.saqrcorp.tech/legal/).
