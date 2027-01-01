# saqr-icons

The 2,055 SVG files of [Saqr Icons](https://icons.saqrcorp.tech/), published by Saqr Tech, with an ESM module that maps each icon ID to its SVG markup. No framework and no dependencies.

> Not on npm yet, so `npm install saqr-icons` fails. Build the package from the repository and install the file, as below.

## Install

You need Node 22.13 or newer and pnpm 11 (`corepack enable` gives you the version the repository asks for).

```bash
git clone https://github.com/SaqrCorp/icons.saqrtech.github.io.git saqr-icons
cd saqr-icons
pnpm install
pnpm --filter saqr-icons pack --pack-destination ..
```

That writes `saqr-icons-1.0.0.tgz` next to the clone. Install it in your project by its path:

```bash
npm install ../saqr-icons-1.0.0.tgz
```

## Use

Icon IDs are kebab-case and match the file names, for example `search`, `map-pin` or `file-text`. Find any icon in the [catalogue](https://icons.saqrcorp.tech/).

### SVG strings

```js
import { icons, iconNames, getIcon } from "saqr-icons";

button.innerHTML = icons.search;

iconNames.length; // 2055
getIcon("not-an-icon"); // undefined
```

`icons` is a frozen object from ID to markup. Each string is the canonical SVG: `viewBox="0 0 24 24"`, 24 × 24, `stroke="currentColor"`, a 1.75 stroke, square caps and mitered joins, so an inlined icon takes the surrounding text color. TypeScript users get an `IconName` union of every ID.

The module holds every icon, so a bundler includes all of them. When you need only a few, import the files instead.

### SVG files

Each icon is also a standalone file under `saqr-icons/svg/`:

```js
import searchUrl from "saqr-icons/svg/search.svg";
```

or, without a bundler, from `node_modules/saqr-icons/dist/svg/search.svg`.

### Accessibility

The SVGs carry no title. Hide a decorative icon with `aria-hidden="true"` and label the control around it:

```html
<button type="button" aria-label="Search">
  <!-- icons.search, with aria-hidden="true" added -->
</button>
```

## License

This package is not under one license:

- The icon files are derived from [Lucide](https://lucide.dev/) and remain under Lucide's ISC license. The icons Lucide took from [Feather](https://feathericons.com/) also remain under Feather's MIT license. Both notices are in `LICENSE-LUCIDE`.
- Saqr Tech's changes to the icons are licensed under MIT (`LICENSE-MIT`). The MIT grant does not replace the ISC and MIT terms of the artwork.
- The JavaScript in `dist/index.js` is MIT (`LICENSE-MIT`).

Keep `LICENSE-LUCIDE` and `NOTICE` with any copy of the icons, and credit the sources, for example:

> Icons by Saqr Icons (https://icons.saqrcorp.tech/), based on Lucide (https://lucide.dev/) and Feather (https://feathericons.com/). Licensed under MIT, with Lucide's ISC notice kept.

Saqr Tech names and logos are not licensed; see [TRADEMARKS.md](https://github.com/SaqrCorp/icons.saqrtech.github.io/blob/main/docs/TRADEMARKS.md).
