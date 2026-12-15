# Launch runbook: moving Saqr Icons to the Saqr Tech domain

Saqr Tech has no domain yet. This file is what to do in this repository on the day it has one. `DOMAIN` stands for
that domain (for example `saqr.example`); the catalogue moves to `icons.DOMAIN`. Nothing here changes until then.

## 1. Where things are today

| What | Where | Notes |
| --- | --- | --- |
| Catalogue and CDN files | Cloudflare Worker `icons`, `https://icons.sqr.workers.dev/` (Saqr Tech's Cloudflare account, workers.dev subdomain `sqr`) | Deployed by Cloudflare Workers Builds on every push to `main` (`docs/RELEASES.md`). `workers_dev: true` in `wrangler.jsonc` |
| GitHub Pages | `https://saqrcorp.github.io/icons.saqrtech.github.io/` | Legacy build of `main` at the root: Jekyll renders `README.md` and serves the repository's files at their paths, for example `/icons/outline/search.svg`. No custom domain and no `CNAME` file |
| Raw files at a commit | `https://raw.githubusercontent.com/SaqrCorp/icons.saqrtech.github.io/<commit>/icons/outline/<id>.svg` | How other projects can fetch icons at a pinned commit. Depends only on the repository's name |
| npm | Nothing published | `saqr-icons` (unscoped, ready, `.github/workflows/publish-npm.yml`); `@saqr-tech/icons`, `@saqr-tech/icons-react`, `@saqr-tech/icons-svelte` (scope not created) |
| Saqr Tech website link | `https://saqrtech.sqr.workers.dev/` | Header and footer of the catalogue |
| Saqr Tech Community links | `https://community.sqr.workers.dev/` (Saqr Tech's Cloudflare account, workers.dev subdomain `sqr`) | The footer's Help column: the set's help articles, forum and ideas |
| Contact | `saqrcorp@gmail.com` | `.github/SECURITY.md`, `.github/CODE_OF_CONDUCT.md` |

What this repository publishes, which other sites, apps and Saqr Tech repositories may link to:

| Path on the catalogue host | What |
| --- | --- |
| `/`, `/ar/` | The catalogue pages |
| `/generated/saqr-icons.css`, `/generated/fonts/saqr-icons.{woff2,woff,ttf}` | The CDN stylesheet and icon font (fonts carry `Access-Control-Allow-Origin: *`) |
| `/generated/saqr-sprite.svg`, `/generated/catalogue.json`, `/generated/saqr-icons-all.zip` | Sprite, catalogue data, every SVG in one archive |
| `/generated/LICENSE-LUCIDE`, `/generated/LICENSE-CC-BY-4.0`, `/generated/NOTICE` | The notices that travel with the CDN files |
| Repository paths `icons/outline/<id>.svg`, `metadata/*.json` | On GitHub Pages and raw GitHub, at any commit |

Sadim's `scripts/sync-icons.mjs` and the Wasl and Nour icon sync scripts fetch icons at a pinned commit. This
repository cannot see which of the addresses above they use, so every one of them keeps working after the switch.

## 2. The one place

`site.config.json` at the repository root:

| Key | Today | After the switch |
| --- | --- | --- |
| `iconsOrigin` | `https://icons.sqr.workers.dev` | `https://icons.DOMAIN` |
| `companyOrigin` | `https://saqrtech.sqr.workers.dev` | `https://DOMAIN` |
| `communityOrigin` | `https://community.sqr.workers.dev` | `https://community.DOMAIN`, once Saqr Tech Community answers there (the footer's Help links: `/{lang}/help/icons`, `/{lang}/forum/icons` and its ideas). Its public address is on the same `sqr` account as the catalogue, so it moves on domain day too; Community's own runbook names the address |
| `repository` | `https://github.com/SaqrCorp/icons.saqrtech.github.io` | unchanged |
| `contactEmail` | `saqrcorp@gmail.com` | `hello@DOMAIN` |
| `operator.en`, `operator.ar` | `Saqr Tech`, `صقر تك` | the registered name in English and Arabic, once the company is registered |
| `products.wasl`, `products.nour`, `products.sadim`, `products.sshield` | each product's address | each product's new address, when it moves |
| `redirectHosts` | `[]` | `["icons.sqr.workers.dev"]` |

The catalogue (`website/src/constants.ts`), the Worker (`worker/index.js`) and the `saqr-icons` package header
(`packages/saqr-icons/scripts/generate.mjs`) read it. The footer shows `© <year> <operator>`.

Literals that cannot read it. `tests/site-config.test.mjs` fails until each one matches `site.config.json`:

| Value | Files |
| --- | --- |
| Catalogue host | `README.md`, `NOTICE`, `package.json`, `packages/{core,react,svelte,saqr-icons}/package.json` (`homepage`), `packages/saqr-icons/README.md`, `docs/DEPENDENCIES.md`, `docs/LICENSING.md`, `docs/RELEASES.md`, `docs/TRADEMARKS.md`. The HTML pages, `robots.txt`, `sitemap.xml` and `.well-known/security.txt` get it at build time from `website/vite.config.ts` |
| Saqr Tech website host | `README.md` (top links) |
| Contact email | `.github/SECURITY.md`, `.github/CODE_OF_CONDUCT.md` |

To rewrite the catalogue host in those files (this runbook keeps the old host on purpose):

```bash
rg -l 'icons\.sqr\.workers\.dev' README.md NOTICE package.json packages docs website \
  -g '!LAUNCH-RUNBOOK.md' | xargs sed -i 's#icons\.sqr\.workers\.dev#icons.DOMAIN#g'
sed -i 's#saqrtech\.sqr\.workers\.dev#DOMAIN#g' README.md
sed -i 's#saqrcorp@gmail\.com#hello@DOMAIN#g' .github/SECURITY.md .github/CODE_OF_CONDUCT.md
```

Then set `redirectHosts` and the origins in `site.config.json` by hand.

## 3. Domain day steps

1. The `DOMAIN` zone must be in the same Cloudflare account as the `icons` Worker (the account with workers.dev
   subdomain `sqr`). A Workers custom domain needs the zone in the Worker's account. If the zone is elsewhere:
   (a) move the Worker to that account (it has no data, so only a redeploy and the Workers Builds connection), or
   (b) a small proxy Worker in the zone's account that forwards to `icons.sqr.workers.dev` (each request then
   counts against both accounts' daily limit), or (c) a second domain on this account (a second registration).
2. `hello@DOMAIN` forwards to the owner's inbox (Cloudflare Email Routing, set up once for the whole domain).
3. Cloudflare dashboard, Workers and Pages, `icons`, Settings, Domains and Routes, Add, Custom domain:
   `icons.DOMAIN`. Cloudflare creates the DNS record and the certificate. Leave the `workers.dev` route on.
4. Check `https://icons.DOMAIN/` and `https://icons.DOMAIN/generated/saqr-icons.css` answer 200.
5. Open one pull request from `iiGreenFOXYT/<slug>` with section 2's changes: `site.config.json` (origins,
   `contactEmail`, `redirectHosts`) and every literal. CI runs `tests/site-config.test.mjs`. Merge it; Workers
   Builds deploys.
6. Repository settings, About, Website: `https://icons.DOMAIN/` (`gh repo edit --homepage https://icons.DOMAIN/`).
7. Google Search Console: add a Domain property for `DOMAIN` (a DNS TXT record, covers `icons.DOMAIN`) and submit
   `https://icons.DOMAIN/sitemap.xml`. Bing Webmaster Tools: import the property from Search Console.
8. npm, only with the owner's approval for a release: publish `saqr-icons` after step 5, so the published
   `homepage` is the new host (a published version's metadata cannot change). Publishing the `@saqr-tech/*`
   packages first needs the `saqr-tech` npm organization (section 6).
9. Do not add a `CNAME` file or a GitHub Pages custom domain: `icons.DOMAIN` belongs to the Worker, and Pages must
   keep its `saqrcorp.github.io` address.

Not used by this repository, so nothing to change: Turnstile, Firebase, OAuth callbacks, CORS allow lists (the
fonts already allow every origin), payment callbacks, update or crash endpoints, sending email. The CSP in
`website/public/_headers` names only `'self'`. `/.well-known/security.txt` is written at build time by
`website/vite.config.ts` from `site.config.json` (`contactEmail`, `iconsOrigin`, `repository`), so it follows the
host on its own; check that it is served, and renew its `Expires` (2027-12-01) before it passes.

## 4. What keeps the old addresses

| Address | After the switch | For how long |
| --- | --- | --- |
| `icons.sqr.workers.dev/generated/*` and every other file | Served as before, no redirect | Indefinitely: pages and apps outside Saqr Tech link the CDN stylesheet and fonts |
| `icons.sqr.workers.dev/` and `/ar/` | 301 to `icons.DOMAIN` (`worker/index.js`) | Indefinitely |
| GitHub Pages `saqrcorp.github.io/icons.saqrtech.github.io/` | Unchanged; keep Pages on | While any project fetches from it |
| Raw GitHub at a commit | Unchanged | Keep the repository's name: renaming it changes the Pages address |

## 5. Verify

```bash
curl -sI https://icons.DOMAIN/ | head -1                                   # 200
curl -sI https://icons.sqr.workers.dev/ | grep -i -e '^HTTP' -e '^location'  # 301, location https://icons.DOMAIN/
curl -sI https://icons.sqr.workers.dev/ar/ | grep -i '^location'           # https://icons.DOMAIN/ar/
curl -sI https://icons.sqr.workers.dev/generated/saqr-icons.css | head -1  # 200, no redirect
curl -sI https://icons.DOMAIN/generated/fonts/saqr-icons.woff2 | grep -i access-control  # *
curl -s https://icons.DOMAIN/ | grep canonical                              # https://icons.DOMAIN/
curl -s https://icons.DOMAIN/robots.txt                                     # Sitemap on icons.DOMAIN
curl -sI https://saqrcorp.github.io/icons.saqrtech.github.io/icons/outline/search.svg | head -1  # 200
```

Open the catalogue in English and Arabic and check the footer's links reach `DOMAIN` and the copy snippet shows
`icons.DOMAIN`.

## 6. Secrets, variables and accounts

- Secrets and variables: none change. `NPM_TOKEN` (repository secret) is only for publishing `saqr-icons` and is
  not tied to the domain. The Workers Builds connection stays as it is, unless step 1 moves the Worker.
- Accounts to create: an npm user account with two-factor authentication for `saqr-icons`; the npm organization
  `saqr-tech` before any `@saqr-tech/*` package (free for public packages; availability not checked); Google
  Search Console and Bing Webmaster Tools for `DOMAIN`.

## 7. Free limits and costs

| Service | Free | Paid, the owner's later choice | Source |
| --- | --- | --- | --- |
| Cloudflare Workers Free | 100,000 requests a day per account, 10 ms CPU per request; custom domains free. Static asset requests are free and do not count; the script runs only for `/` and `/ar/`, which do count, shared with the account's other Workers | Workers Paid, $5 a month | developers.cloudflare.com/workers/platform/limits/, developers.cloudflare.com/workers/static-assets/billing-and-limitations/ |
| Cloudflare zone, Free plan | DNS, Universal SSL for the apex and first level subdomains, Email Routing | | cloudflare.com/plans/ |
| Domain | | About $11.17 a year for `.com` at Cloudflare Registrar | pricing.registrar.cloudflare.com |
| GitHub Pages | Free for public repositories; 1 GB site, about 100 GB a month of bandwidth (soft) | | docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits |
| npm | Public packages and organizations with public packages are free | | docs.npmjs.com/organizations/ |
| Search Console, Bing Webmaster Tools | Free | | search.google.com/search-console/about, bing.com/webmasters |

## 8. Rollback

Set `redirectHosts` back to `[]` and merge, or revert step 5's pull request: `icons.sqr.workers.dev` serves the
pages again at once and the literals return to the old host. Remove the custom domain in the dashboard only if
the domain itself is given up. GitHub Pages and raw GitHub are never touched, so they need no rollback.
