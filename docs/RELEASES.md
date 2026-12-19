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

The catalogue is served at `https://icons.saqrcorp.tech/` by a Cloudflare Worker using the built files in `website/dist` as static assets. The root `wrangler.jsonc` points at that output. Its `name` must stay `icons`, the Worker name in the Cloudflare dashboard: Workers Builds refuses to deploy when the two differ. Unknown paths return `404.html` with a 404 status, so a mistyped font or stylesheet URL fails loudly instead of returning the catalogue page. Response headers (caching, CORS for fonts, security headers) live in `website/public/_headers`.

The Worker's script, `worker/index.js`, runs only for the pages `/`, `/ar/`, `/legal/` and `/ar/legal/` (`assets.run_worker_first`). It sends a GET or HEAD for them with a 301, cached an hour (`worker/move.mjs`), to the catalogue's address when they are requested on a host listed in `redirectHosts` in `site.config.json` (today the Worker's old workers.dev address), and serves them on every other host. Every other file is a static asset and never runs the script. The pages it passes on keep the `_headers` rules, because answers from `env.ASSETS.fetch` carry them; its own 301 carries the same security headers from `worker/security-headers.mjs`, which `tests/website.test.mjs` keeps equal to the `/*` block of `_headers`. `site.config.json` is the one place for the catalogue's address, the Saqr Tech website, the contact email and the operator's name; moving to a custom domain is in [LAUNCH-RUNBOOK.md](LAUNCH-RUNBOOK.md).

Cloudflare Workers Builds deploys every push to `main` from the repository root: build command `pnpm run build`, deploy command `npx wrangler deploy`. Both `npx wrangler` there and `pnpm run deploy:worker` run the Wrangler version pinned in `devDependencies` ("Workers Builds will use the Wrangler version set in your `package.json`", Cloudflare, Workers Builds configuration, read 15 December 2026: <https://developers.cloudflare.com/workers/ci-cd/builds/configuration/>). Node.js comes from `.node-version` (22), the file both Workers Builds and CI read; before it existed, Workers Builds built on Node.js 24 while CI tested on 22. pnpm is 11.25.0, from `packageManager`.

To build and deploy by hand with Wrangler:

```bash
pnpm run build
pnpm exec wrangler dev --config wrangler.jsonc
pnpm run deploy:worker
```

Authenticate Wrangler with the intended Cloudflare account before deploying.

`wrangler.jsonc` turns on Workers Logs (`observability`): each run of `worker/index.js` and any exception it throws, for seven days, under Workers and Pages, `icons`, Observability.

### When a deploy fails

A failed Workers Build changes nothing in production: the last good version keeps serving. The build reports to GitHub as the check run "Workers Builds: icons" on the commit, and `.github/workflows/deploy-failure.yml` opens an issue titled "Deploy failed: Workers Builds: icons" with the commit and the build log (or comments on the one already open). GitHub emails new issues to everyone watching the repository. Fix `main`, then close the issue once a build of `main` succeeds.

### Rollback

Every deploy is a Worker version; Cloudflare keeps the 100 most recent ones to roll back to (Cloudflare, "Rollbacks", read 15 December 2026: <https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/>).

1. Cloudflare dashboard, Workers and Pages, `icons`, Deployments.
2. On the last good version, the three-dot menu, Rollback. Give a reason. It is live within seconds.
3. Revert the bad commit on `main` with a pull request; until then the next push to `main` deploys it again.

From a terminal: `pnpm exec wrangler versions list`, then `pnpm exec wrangler rollback <version-id> --message "<reason>"`. A rollback also rolls back `/generated/`, which other sites load: check the CDN files after it.

Gradual deployments (a new version to a share of visitors first) are not used: a split could send one visitor's page and its hashed `/assets/` files from different versions unless version affinity is set up (Cloudflare, "Version affinity", read 15 December 2026: <https://developers.cloudflare.com/workers/versions-and-deployments/gradual-deployments/version-affinity/>), and the Worker script only redirects four pages.

### Monitoring

`.github/workflows/production.yml` runs every day at 05:11 UTC (and on demand from the Actions tab). On the host in `site.config.json` (`iconsOrigin`) it checks both pages, every CDN file with the font's `Access-Control-Allow-Origin: *`, the Content-Security-Policy, the 404, `security.txt` and its `Expires`, and the TLS certificate; on every host in `redirectHosts` it checks that the pages answer and every CDN file still answers 200. It also checks every link in the built catalogue and the READMEs, other sites included. A failure opens or updates the issue "Production check failed".

That is a daily check from one place. An outage between two runs is found by a user first; an uptime monitor that checks every few minutes from several regions closes that gap.

## CI and code scanning

| Workflow             | Runs on                                        | What it does                                                                                                                                                                                                                                                                                                                                   |
| -------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`             | Every pull request and push to `main`          | Lint, build, tests, an offline check of every link in `website/dist`, the `security.txt` expiry (fails from 30 days before it and when it is more than a year ahead, RFC 9116), and Lighthouse CI on `/` and `/ar/` (`lighthouserc.json`: accessibility, best practices and SEO 95 or more, performance 90 or more, layout shift 0.05 or less) |
| `codeql.yml`         | Pull requests, `main`, weekly                  | CodeQL `security-extended` queries for JavaScript and TypeScript and for the workflow files. Leave the repository's CodeQL default setup off: the two cannot run together                                                                                                                                                                      |
| `scorecard.yml`      | `main`, weekly, branch protection changes      | OpenSSF Scorecard; results under Security, Code scanning, and on scorecard.dev                                                                                                                                                                                                                                                                 |
| `production.yml`     | Daily                                          | The live checks above                                                                                                                                                                                                                                                                                                                          |
| `deploy-failure.yml` | A Workers Build of `main` fails                | Opens the deploy issue above                                                                                                                                                                                                                                                                                                                   |
| `indexnow.yml`       | A Workers Build of `main` succeeds, or by hand | Sends the live sitemap's URLs to IndexNow (`api.indexnow.org`), which Bing, Yandex, Naver and Seznam read; Google does not. The key is public and served as `website/public/<key>.txt`; no account or secret. A ping that does not go through is a warning, never a failure                                                                    |
| `publish-npm.yml`    | An `icons-v*` tag                              | Publishes `saqr-icons` (below)                                                                                                                                                                                                                                                                                                                 |

Every action is pinned to a full commit SHA with its release in a comment (GitHub, "Secure use reference", read 15 December 2026: <https://docs.github.com/en/actions/reference/security/secure-use>). Each workflow grants `contents: read` and gives write access only to the job that needs it. `.github/dependabot.yml` proposes npm (root, website, every package) and GitHub Actions updates every Monday, grouped, once a release is seven days old. Every job runs on GitHub's own `ubuntu-24.04` runner, named exactly rather than `ubuntu-latest` so an image change is a reviewed edit (free for a public repository; Scorecard and npm provenance publish only from GitHub-hosted runners). Until 2026-12-15 the Lighthouse, CodeQL, production and deploy-failure jobs ran on Blacksmith.

## Site address, metadata and link previews

The site's address, the repository URL, the Saqr Tech site address and the other products' addresses are written once, in `site.config.json` at the repository root, and read through `website/src/constants.ts`. A small Vite plugin in `website/vite.config.ts` replaces `%ICONS_ORIGIN%`, `%REPO_URL%`, `%SAQR_TECH_ORIGIN%`, the product origins (`%WASL_ORIGIN%`, `%NOUR_ORIGIN%`, `%SADIM_ORIGIN%`, `%SSHIELD_ORIGIN%`), `%CONTACT_EMAIL%` and `%SECURITY_EMAIL%` in the HTML pages, writes the catalogue shell and the legal page (`website/src/legal.ts`) into their pages, adds each indexed page's JSON-LD (`website/src/structured-data.ts`) and writes `robots.txt`, `sitemap.xml` and `.well-known/security.txt`. The Arabic page preloads its four Cairo files, read from the bundle, so the hero does not reflow when they arrive. To move the site to another host, change `site.config.json` only (`docs/LAUNCH-RUNBOOK.md`).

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

The workflow publishes with npm trusted publishing: npm trusts this repository's `publish-npm.yml` in the GitHub environment `npm`, so no npm token is stored, and npm attaches provenance on its own (npm, "Trusted publishing for npm packages", read 15 December 2026: <https://docs.npmjs.com/trusted-publishers/>). It runs on a GitHub-hosted runner because npm accepts trusted publishing and provenance from no other. The `npm` environment holds each run until a maintainer approves it, which is the owner's release approval.

One-time setup, in this order:

1. npm: sign in with the account that will own the package and turn on two-factor authentication (Account, Two-Factor Authentication, an authenticator app or a security key).
2. GitHub, this repository, Settings, Environments, New environment, name `npm`. Tick Required reviewers, add the owner, Save. Under Deployment branches and tags, choose Selected, add the tag rule `icons-v*`.
3. First publish only (npm lets a trusted publisher be added only to a package that exists): create a granular access token on npm with read and write access to packages, expiring in 7 days, and save it as the repository secret `NPM_TOKEN`. Push the first tag as below and approve the run.
4. npm, `saqr-icons`, Settings, Trusted publishing, GitHub Actions: organisation `SaqrCorp`, the repository name from `github.com/SaqrCorp/icons.saqrtech.github.io`, workflow `publish-npm.yml`, environment `npm`. Save.
5. On the same page, Publishing access: "Require two-factor authentication and disallow tokens". Delete the `NPM_TOKEN` secret and the token on npm.

Each release needs explicit owner approval.

1. Get the owner's approval for the version.
2. Set `version` in `packages/saqr-icons/package.json` and merge it to `main`.
3. Push a tag `icons-v<version>` on that commit, for example `git tag icons-v1.0.0 && git push origin icons-v1.0.0`.
4. Approve the waiting run (Actions, the run, Review deployments, `npm`, Approve).

The workflow checks that the tag matches the version, validates the icons, generates the package and runs `npm publish --provenance --access public`. Provenance needs the repository and the package to stay public.
