# @saqr-tech/icons-svelte

Tree-shakeable Svelte components for the Saqr Icons collection.

> This package is prepared for public npm distribution but has not been published yet.

## Install

```bash
npm install @saqr-tech/icons-svelte
```

Svelte 4 or newer is required.

## Use

Import only the icons you need. Icon names use PascalCase:

```svelte
<script>
  import { Search } from "@saqr-tech/icons-svelte";
</script>

<button type="button" aria-label="Search">
  <Search size={20} aria-hidden="true" />
</button>
```

Components accept `size`, `color`, `strokeWidth`, `title`, `class`, and standard SVG attributes. The default size is 24, the default color is `currentColor`, and decorative icons are hidden from assistive technology unless given a title or accessible label.

For example, `bluetooth-searching` is exported as `BluetoothSearching`.

## Licensing

Package code is MIT-licensed. The included icons are derived from [Lucide](https://lucide.dev/) and remain under its ISC license, with Feather's MIT license for the icons Lucide took from Feather; Saqr Tech's changes are licensed under CC BY 4.0. See the included [LICENSE-MIT](LICENSE-MIT), [LICENSE-CC-BY-4.0](LICENSE-CC-BY-4.0), [LICENSE-LUCIDE](LICENSE-LUCIDE), and [NOTICE](NOTICE).
