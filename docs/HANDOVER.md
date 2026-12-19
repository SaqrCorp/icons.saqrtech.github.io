# Handover: Saqr Icons

Start with Saqr Tech's handover kit, [handover/README.md](https://github.com/SaqrCorp/SadimBrowser-internal/blob/main/handover/README.md), in a private repository; this project is its `#icons-site` section. This repository is public, so account details, people and secrets are only in the kit.

## What it is

Saqr Icons: the icon set (SVG sources in `icons/outline/`, metadata in `metadata/`), the catalogue and CDN files at
<https://icons.saqrcorp.tech/>, and the packages in `packages/`. Only `saqr-icons` has a publish workflow, and nothing
is on npm yet. The catalogue is static files on a Cloudflare Worker whose small script only redirects the four pages
from old hosts. No database, no storage binding, no server state. Details: `README.md`, `docs/RELEASES.md`,
`docs/LAUNCH-RUNBOOK.md`.

## Where it lives

Accounts and who holds them: [INVENTORY.md](https://github.com/SaqrCorp/SadimBrowser-internal/blob/main/handover/INVENTORY.md#icons-site) and [ACCESS.md](https://github.com/SaqrCorp/SadimBrowser-internal/blob/main/handover/ACCESS.md#icons-site).

| What              | Where                                                                                                                                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source            | GitHub `SaqrCorp/icons.saqrtech.github.io` (public), branch `main`                                                                                                                                                           |
| Catalogue and CDN | Worker `icons` on Saqr Tech's main Cloudflare account (the one with the `saqrcorp.tech` zone): custom domain `icons.saqrcorp.tech`, and `icons.sqr.workers.dev` (on; its pages 301 to the custom domain, its CDN files stay) |
| Worker config     | `wrangler.jsonc`: `ASSETS` binding over `website/dist`, `worker/index.js` for the pages in `run_worker_first`, Workers Logs on                                                                                               |
| GitHub Pages      | Legacy build of `main` at the root: `https://saqrcorp.github.io/icons.saqrtech.github.io/`                                                                                                                                   |
| npm               | `saqr-icons` (unscoped), published by `.github/workflows/publish-npm.yml`; not published yet                                                                                                                                 |
| Checks            | `ci.yml`, `codeql.yml`, `scorecard.yml`, `production.yml` (daily), `deploy-failure.yml`                                                                                                                                      |

## Run it locally

```bash
pnpm install                                # pnpm 11.25.0, Node 22.13 or newer
pnpm --filter saqr-icons-website dev        # the catalogue with Vite
pnpm run build && pnpm exec wrangler dev --config wrangler.jsonc   # as deployed, with _headers and the script
```

`pnpm test`, `pnpm lint` and `pnpm typecheck` are what CI runs (`README.md`, "Development").

## Deploy and roll back

The Worker has no deploy workflow. Cloudflare Workers Builds is connected to this repository: every push to `main`
runs `pnpm run build`, then `npx wrangler deploy` (Wrangler pinned in `devDependencies`, Node from `.node-version`).
A failed build changes nothing live; it shows as the check run "Workers Builds: icons" and `deploy-failure.yml` opens
an issue. By hand, with Wrangler signed in to the right account: `pnpm run deploy:worker`. When that check run
succeeds, `indexnow.yml` sends the sitemap's URLs to IndexNow (Bing, Yandex, Naver, Seznam; Google does not use it)
with the public key in `website/public/<key>.txt`; it needs no account or secret and never fails a deploy.

Roll back: Cloudflare dashboard, Workers and Pages, `icons`, Deployments, Rollback on the last good version (the last
100 are kept), or `pnpm exec wrangler versions list` and `pnpm exec wrangler rollback <version-id> --message
"<reason>"`. Then revert the bad commit on `main`. A rollback also rolls back `/generated/`, which other sites load.

npm: push a tag `icons-v<version>` matching `packages/saqr-icons/package.json`; `publish-npm.yml` waits in the GitHub
environment `npm` for the owner's approval, then runs `npm publish --provenance`. It authenticates with npm trusted
publishing; `NPM_TOKEN` is only for the very first publish (`docs/RELEASES.md`, "npm Publishing"). A published version
cannot be replaced: roll forward with a new version, or `npm deprecate` the bad one.

Free limits: Workers Free 100,000 requests a day per account, shared with the account's other Workers (static asset
requests are free; only the four pages run the script); Workers Builds Free 3,000 build minutes a month; GitHub
Actions free on GitHub's runners for a public repository, where every workflow runs (`ubuntu-24.04`; before
2026-12-15 some ran on Blacksmith); GitHub Pages 1 GB and about 100 GB a month; npm free for public packages.

## Secrets and variables

| Name                      | Kind                                                                                                     | What reads it                                        | What breaks                                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `NPM_TOKEN`               | Repository secret; npm granular token, read and write packages, 7 days. First publish only, then deleted | `publish-npm.yml` (`NODE_AUTH_TOKEN`)                | Missing before the first publish: npm refuses it. Left in place after: a needless key that can publish |
| npm trusted publisher     | npm package setting (organisation `SaqrCorp`, this repository, `publish-npm.yml`, environment `npm`)     | npm, through GitHub's OIDC token (`id-token: write`) | Repository, workflow or environment renamed: publishing fails                                          |
| Environment `npm`         | GitHub environment with required reviewers and the tag rule `icons-v*`                                   | `publish-npm.yml`                                    | Missing: the job runs with no approval. Wrong reviewer: nobody can approve                             |
| `GITHUB_TOKEN`            | Automatic, per workflow run                                                                              | `deploy-failure.yml`, `production.yml` (issues)      | Nothing to rotate                                                                                      |
| Workers Builds connection | Cloudflare's GitHub app on `SaqrCorp`, with access to this repository                                    | Workers Builds                                       | Removed or repository not granted: pushes stop deploying, silently                                     |

The Worker itself has no secrets and no variables. How to make, set, check and remove each:
[SECRETS.md](https://github.com/SaqrCorp/SadimBrowser-internal/blob/main/handover/SECRETS.md#icons-site).

## Moving it

`site.config.json` is the one place for the catalogue's address, the Saqr Tech links, the contact and security
addresses, the operator and `redirectHosts`. The catalogue, the Worker and the `saqr-icons` package read it, and
`tests/site-config.test.mjs` fails until every literal copy (listed in `docs/LAUNCH-RUNBOOK.md`, section 2) matches.

To another Cloudflare account: the Worker holds no data, so it is a redeploy. Put the zone in the same account as the
Worker (a custom domain needs it), remake the Workers Builds connection (project name `icons`, the `name` in
`wrangler.jsonc`, build `pnpm run build`, deploy `npx wrangler deploy`), add the custom domain, then delete the old
Worker. Its workers.dev host changes with the account, and other sites link the CDN files there: keep the old account's
Worker serving, or tell them. To another host: `website/dist` is static, but `_headers` is in Cloudflare's format and
the 301s live in `worker/move.mjs`, called from `worker/index.js`. GitHub Pages, raw GitHub links and the npm trusted publisher all depend on the
repository's name: never rename it. Steps: [MOVE.md](https://github.com/SaqrCorp/SadimBrowser-internal/blob/main/handover/MOVE.md#icons-site).

## Open risks

- The workers.dev host is tied to the Cloudflare account; moving accounts breaks CDN links that use it.
- Nothing on npm yet: the package name `saqr-icons` stays free for anyone until the first publish.
- The `npm` environment and the trusted publisher are one-time owner steps (`docs/RELEASES.md`); until the
  environment has reviewers, anyone who can push an `icons-v*` tag publishes as soon as `NPM_TOKEN` is set.
- Production is checked once a day; there is no uptime monitor.
- `security.txt` expires 2027-12-01 (written by `website/vite.config.ts`); CI fails 30 days before.
- One owner holds the Cloudflare account, the GitHub organisation and the npm account
  ([OWNER-STEPS.md](https://github.com/SaqrCorp/SadimBrowser-internal/blob/main/handover/OWNER-STEPS.md)).
