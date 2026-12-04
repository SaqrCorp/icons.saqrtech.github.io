# Saqr Icons

Saqr Icons is a collection of 2,055 outline SVG icons by [Saqr Tech](https://saqrtech.sqr.workers.dev/). Each icon uses a 24×24 viewBox and `currentColor` for its stroke.

[Browse and download icons](https://icons.sqr.workers.dev/) · [Source repository](https://github.com/SaqrCorp/icons.saqrtech.github.io)

## Use on a website with the CSS CDN

Add the stylesheet once in your page's `<head>`:

```html
<link rel="stylesheet" href="https://icons.sqr.workers.dev/generated/saqr-icons.css">
```

Then use an icon anywhere in your HTML. The icon name comes after `saqr-icon-`:

```html
<i class="saqr-icon saqr-icon-search" aria-hidden="true"></i>
```

The same stylesheet works in React and Svelte; add the link to your app's HTML shell once.

### React

```jsx
export function SearchButton() {
  return (
    <button type="button" aria-label="Search">
      <i className="saqr-icon saqr-icon-search" aria-hidden="true" />
    </button>
  );
}
```

### Svelte

```svelte
<button type="button" aria-label="Search">
  <i class="saqr-icon saqr-icon-search" aria-hidden="true"></i>
</button>
```

For another icon, open it in the catalogue and copy its class from the **CDN** tab. This CSS-font option loads the stylesheet and font from the internet. The React and Svelte component packages are prepared but not yet published to npm; see the [React package guide](packages/react/README.md) and [Svelte package guide](packages/svelte/README.md).

## Use icons offline

Download the archive, then extract it into your app's static assets folder (for example, `public/saqr-icons/`). It contains the SVGs under `svg/outline/`, metadata, and the icon artwork licenses.

Download: [saqr-icons-all.zip](https://icons.sqr.workers.dev/generated/saqr-icons-all.zip)

```bash
curl -L "https://icons.sqr.workers.dev/generated/saqr-icons-all.zip" -o saqr-icons-all.zip
```

After extracting to `public/saqr-icons/`, reference an icon by its local path:

```html
<img src="/saqr-icons/svg/outline/search.svg" alt="Search" width="24" height="24">
```

The same file works in React and Svelte:

```jsx
<img src="/saqr-icons/svg/outline/search.svg" alt="Search" width={24} height={24} />
```

```svelte
<img src="/saqr-icons/svg/outline/search.svg" alt="Search" width="24" height="24">
```

Local SVGs need no network connection. An external `<img>` does not inherit CSS `currentColor`; use the CSS CDN while online, or inline the SVG markup when you need CSS-controlled stroke colors. Use descriptive alternative text for meaningful images; for decorative icons use empty alt text and label the surrounding control.

### Keep the CSS icon classes offline

You can also download the stylesheet and font files, preserving this folder structure in your app:

```text
public/
└── generated/
    ├── saqr-icons.css
    └── fonts/
        ├── saqr-icons.woff2
        ├── saqr-icons.woff
        └── saqr-icons.ttf
```

Download [the stylesheet](https://icons.sqr.workers.dev/generated/saqr-icons.css), [WOFF2](https://icons.sqr.workers.dev/generated/fonts/saqr-icons.woff2), [WOFF](https://icons.sqr.workers.dev/generated/fonts/saqr-icons.woff), and [TTF](https://icons.sqr.workers.dev/generated/fonts/saqr-icons.ttf) into the matching locations. The CSS uses relative font paths, so keep the structure intact. Then load the local stylesheet from your app shell:

```html
<link rel="stylesheet" href="/generated/saqr-icons.css">
```

Use the same `saqr-icon` classes shown above; the font and icons will then load from your app instead of the CDN.

## License

The icon artwork is a restyled derivative of [Lucide](https://lucide.dev/), used under its ISC license (with Feather's MIT license for the icons Lucide took from Feather); see [LICENSE-LUCIDE](LICENSE-LUCIDE). Saqr Tech's modifications are licensed under [CC BY 4.0](LICENSE-CC-BY-4.0). Software and tooling are licensed under the [MIT License](LICENSE-MIT). When redistributing icons, keep `LICENSE-LUCIDE` and `NOTICE` with them, credit Saqr Icons and Lucide, and link to the [catalogue](https://icons.sqr.workers.dev/). See [NOTICE](NOTICE) for details.
