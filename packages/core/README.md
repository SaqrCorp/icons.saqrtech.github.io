# @saqr-tech/icons

The SVG files and metadata of [Saqr Icons](https://icons.saqrcorp.tech/), with functions that look an icon up by ID and render it as an SVG string. 2,055 icons in 38 categories, based on Lucide. No framework and no runtime dependencies.

> Not on npm yet, so `npm install @saqr-tech/icons` fails. Build the package from the repository and install the file, as below.

## Install

You need Node 22.13 or newer and pnpm 11 (`corepack enable` gives you the version the repository asks for).

```bash
git clone https://github.com/SaqrCorp/icons.saqrtech.github.io.git saqr-icons
cd saqr-icons
pnpm install
pnpm --filter @saqr-tech/icons pack --pack-destination ..
```

That writes `saqr-tech-icons-1.0.0.tgz` next to the clone. Install it in your project by its path:

```bash
npm install ../saqr-tech-icons-1.0.0.tgz
```

## Use

Icon IDs are kebab-case and match the file names, for example `search`, `map-pin` or `file-text`. Find any icon in the [catalogue](https://icons.saqrcorp.tech/).

### Render an SVG string

```js
import { getIcon, renderIconSvg } from "@saqr-tech/icons";

getIcon("ampersand"); // { id, name, category, style, viewBox, body }
getIcon("not-an-icon"); // undefined

const svg = renderIconSvg("search", { size: 20, strokeWidth: 1.75 });
```

`renderIconSvg` throws on an unknown ID. It takes `size` (default 24), `color` (default `currentColor`), `strokeWidth` (default 1.75), `className`, `title` and `ariaLabel`. Without a title or label the SVG gets `aria-hidden="true"`; with one it gets `role="img"`.

`iconRegistry` holds every icon, so a bundler includes all of them. For a few icons, import each one on its own:

```js
import search from "@saqr-tech/icons/icons/search";
```

### SVG files

Each icon is a file under `@saqr-tech/icons/svg/outline/`, for example `@saqr-tech/icons/svg/outline/search.svg`.

### Metadata

In Node, `@saqr-tech/icons/metadata` reads the JSON files shipped in `metadata/`:

```js
import { getCategoriesMetadata, getCodepoints, getIconsMetadata } from "@saqr-tech/icons/metadata";

getIconsMetadata().length; // 2055
getCategoriesMetadata().length; // 38
getCodepoints().search; // the icon font's codepoint for search
```

## License

This package is not under one license:

- The icon files are derived from [Lucide](https://lucide.dev/) and remain under Lucide's ISC license. The icons Lucide took from [Feather](https://feathericons.com/) also remain under Feather's MIT license. Both notices are in `LICENSE-LUCIDE`.
- Saqr Tech's changes to the icons are licensed under MIT (`LICENSE-MIT`). The MIT grant does not replace the ISC and MIT terms of the artwork.
- The JavaScript is MIT (`LICENSE-MIT`).

Keep `LICENSE-LUCIDE` and `NOTICE` with any copy of the icons. Saqr Tech names and logos are not licensed; see [TRADEMARKS.md](https://github.com/SaqrCorp/icons.saqrtech.github.io/blob/main/docs/TRADEMARKS.md).
