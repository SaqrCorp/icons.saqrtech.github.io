// Which requests leave an old host (worker/index.js): a GET or HEAD on a host in
// `redirectHosts` (site.config.json) moves to the same path and query on
// `iconsOrigin`. Any other method is served where it was asked, so nothing but
// a plain page load is ever redirected. The script runs only for the page
// addresses (wrangler.jsonc `assets.run_worker_first`), so files never move.
import { movedTo } from "./security-headers.mjs";

/** The 301 for `request`, or null to serve it as before. */
export function moveFor(request, { iconsOrigin, redirectHosts }) {
  const url = new URL(request.url);
  const target = new URL(iconsOrigin);
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  if (!redirectHosts.includes(url.host) || url.host === target.host) return null;
  return movedTo(`${target.origin}${url.pathname}${url.search}`);
}
