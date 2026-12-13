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

The catalogue is served at `https://icons.sqr.workers.dev/` by an assets-only Cloudflare Worker using the built files in `website/dist`. The root `wrangler.jsonc` points at that output. Its `name` must stay `icons`, the Worker name in the Cloudflare dashboard: Workers Builds refuses to deploy when the two differ. Unknown paths return `404.html` with a 404 status, so a mistyped font or stylesheet URL fails loudly instead of returning the catalogue page. Response headers (caching, CORS for fonts, security headers) live in `website/public/_headers`.

For Cloudflare Workers Builds, use the repository root as the project root, `pnpm run build` as the build command, and `pnpm run deploy:worker` as the deploy command. Use Node.js 22.13 or later and pnpm 11.25.0.

To build and deploy manually with Wrangler:

```bash
pnpm run build
pnpm dlx wrangler@4.169.1 dev --config wrangler.jsonc
pnpm run deploy:worker
```

Authenticate Wrangler with the intended Cloudflare account before deploying.

## npm Publishing (Requires Explicit Owner Authorization)
Do not publish packages to npm without explicit owner approval, configured `@saqr-tech` npm organization ownership, and `NPM_TOKEN` configured in repository secrets.

### saqr-icons

`packages/saqr-icons` (the SVG files and an ID to SVG string map) is published by `.github/workflows/publish-npm.yml`. The `@saqr` npm scope belongs to another account, so the package uses the unscoped name `saqr-icons`, which was free on 2026-12-13.

The owner's steps, once:

1. Sign in to npm with the account that will own the package and turn on two-factor authentication.
2. Create a granular access token with read and write access to packages (it can be limited to `saqr-icons` after the first publish), and save it as the repository secret `NPM_TOKEN`.

Each release:

1. Set `version` in `packages/saqr-icons/package.json` and merge it to `main`.
2. Push a tag `icons-v<version>` on that commit, for example `git tag icons-v1.0.0 && git push origin icons-v1.0.0`.

The workflow checks that the tag matches the version, validates the icons, generates the package and runs `npm publish --provenance --access public`. Without `NPM_TOKEN` it prints a notice and publishes nothing. Provenance needs the repository to stay public.
