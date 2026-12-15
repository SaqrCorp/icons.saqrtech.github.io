# Releases & Publishing

## Versioning
- All packages (`@saqr-tech/icons`, `@saqr-tech/icons-react`, `@saqr-tech/icons-svelte`) follow Semantic Versioning (`MAJOR.MINOR.PATCH`).
- Existing PUA codepoints in `metadata/codepoints.json` are immutable across all releases.

## Pre-Release Verification
```bash
pnpm validate
pnpm lint
pnpm build
pnpm test
```

## Cloudflare Workers Deployment

The catalogue is served at `https://icons.sqr.workers.dev/` by a Cloudflare Worker using the built files in `website/dist` as static assets. The root `wrangler.jsonc` points at that output. Its `name` must stay `icons`, the Worker name in the Cloudflare dashboard: Workers Builds refuses to deploy when the two differ. Unknown paths return `404.html` with a 404 status, so a mistyped font or stylesheet URL fails loudly instead of returning the catalogue page. Response headers (caching, CORS for fonts, security headers) live in `website/public/_headers`.

The Worker's script, `worker/index.js`, runs only for the pages `/` and `/ar/` (`assets.run_worker_first`). It sends them with a 301 to the catalogue's address when they are requested on a host listed in `redirectHosts` in `site.config.json`; that list is empty, so today it only serves the page. Every other file is a static asset and never runs the script. The pages it passes on keep the `_headers` rules, because answers from `env.ASSETS.fetch` carry them; its own 301 carries the same security headers from `worker/security-headers.mjs`, which `tests/website.test.mjs` keeps equal to the `/*` block of `_headers`. `site.config.json` is the one place for the catalogue's address, the Saqr Tech website, the contact email and the operator's name; moving to a custom domain is in [LAUNCH-RUNBOOK.md](LAUNCH-RUNBOOK.md).

For Cloudflare Workers Builds, use the repository root as the project root, `pnpm run build` as the build command, and `pnpm run deploy:worker` as the deploy command. Use Node.js 22.13 or later and pnpm 11.25.0.

To build and deploy manually with Wrangler:

```bash
pnpm run build
pnpm dlx wrangler@4.169.1 dev --config wrangler.jsonc
pnpm run deploy:worker
```

Authenticate Wrangler with the intended Cloudflare account before deploying.

## Site address, metadata and link previews

The site's address, the repository URL, the Saqr Tech site address and the other products' addresses are written once, in `site.config.json` at the repository root, and read through `website/src/constants.ts`. A small Vite plugin in `website/vite.config.ts` replaces `%ICONS_ORIGIN%`, `%REPO_URL%`, `%SAQR_TECH_ORIGIN%`, `%WASL_ORIGIN%`, `%NOUR_ORIGIN%`, `%SADIM_ORIGIN%` and `%SSHIELD_ORIGIN%` in the HTML pages, adds each indexed page's JSON-LD (`website/src/structured-data.ts`) and writes `robots.txt`, `sitemap.xml` and `.well-known/security.txt`. The Arabic page preloads its four Cairo files, read from the bundle, so the hero does not reflow when they arrive. To move the site to another host, change `site.config.json` only (`docs/LAUNCH-RUNBOOK.md`).

Each language has its own title, description, canonical URL, hreflang links and preview card (`website/public/og/saqr-icons-en.png`, `saqr-icons-ar.png`, 1200 × 630). The runtime language switch updates the same tags. The site icons (`favicon.ico`, `apple-touch-icon.png`, `brand/icon-*.png`) and the manifest (`site.webmanifest`) are in `website/public`.

The cards and icons are committed PNG files rendered by `website/scripts/social-images.mjs` from the site's strings (`cardHeadline`, `cardLine`), the falcon mark and real icons from `icons/outline`. Run it after a change to the copy, the icon count or the mark. It uses Playwright's Chromium and sharp from a folder outside the repository, so neither becomes a dependency:

```bash
npm install --prefix /tmp/social-tools playwright@1.61.1 sharp@0.34.5
npx --prefix /tmp/social-tools playwright install chromium
pnpm install
SOCIAL_TOOLS_DIR=/tmp/social-tools node website/scripts/social-images.mjs --github /tmp/social-preview.png
```

`--github` also writes the 1280 × 640 social preview for the repository settings (Settings, General, Social preview); it is not committed.

## npm Publishing

`@saqr-tech/icons`, `@saqr-tech/icons-react` and `@saqr-tech/icons-svelte` are built and tested here but are not published and have no publish workflow. Publishing them needs explicit owner approval, the `@saqr-tech` npm organization and a workflow like the one below.

### saqr-icons

`packages/saqr-icons` (the SVG files and an ID to SVG string map) is published by `.github/workflows/publish-npm.yml`. The `@saqr` npm scope belongs to another account, so the package uses the unscoped name `saqr-icons`, which was free on 2026-12-13.

One-time setup:

1. Sign in to npm with the account that will own the package and turn on two-factor authentication.
2. Create a granular access token with read and write access to packages (it can be limited to `saqr-icons` after the first publish), and save it as the repository secret `NPM_TOKEN`.

Each release needs explicit owner approval before the tag is pushed. A configured `NPM_TOKEN` is not approval.

1. Get the owner's approval for the version.
2. Set `version` in `packages/saqr-icons/package.json` and merge it to `main`.
3. Push a tag `icons-v<version>` on that commit, for example `git tag icons-v1.0.0 && git push origin icons-v1.0.0`.

The workflow checks that the tag matches the version, validates the icons, generates the package and runs `npm publish --provenance --access public`. Without `NPM_TOKEN` it prints a notice and publishes nothing. Provenance needs the repository to stay public.
