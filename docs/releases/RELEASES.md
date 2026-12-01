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

## GitHub Pages Deployment

Pushing to `main` triggers `.github/workflows/deploy-pages.yml`, which builds `website/dist` and deploys to GitHub Pages (`https://icons.saqrtech.github.io`).

## Cloudflare Workers Deployment

The catalogue is served by a Cloudflare Worker using the built files in `website/dist`. The root `wrangler.jsonc` points the Worker asset binding at that output, and `worker/index.js` forwards requests to it.

For Cloudflare Workers Builds, use the repository root as the project root, `pnpm run build` as the build command, and `pnpm run deploy:worker` as the deploy command. Use Node.js 22.12 or later and pnpm 11.25.0.

To build and deploy manually with Wrangler:

```bash
pnpm run build
pnpm dlx wrangler@4.169.1 dev --config wrangler.jsonc
pnpm run deploy:worker
```

Authenticate Wrangler with the intended Cloudflare account before deploying.

## npm Publishing (Requires Explicit Owner Authorization)
Do not publish packages to npm without explicit owner approval, configured `@saqr-tech` npm organization ownership, and `NPM_TOKEN` configured in repository secrets.
