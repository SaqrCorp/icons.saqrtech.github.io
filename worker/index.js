// The catalogue is static assets. This script runs only for the page addresses
// in wrangler.jsonc `assets.run_worker_first`. A page requested on a host listed
// in `redirectHosts` (site.config.json) moves to `iconsOrigin` with a 301. Every
// other path, /generated/ included, is served as before on every host, because
// other sites and apps link to those files. `redirectHosts` names the old
// workers.dev host now that the custom domain answers
// (docs/LAUNCH-RUNBOOK.md). The pages it passes to env.ASSETS.fetch get the
// _headers rules; its own 301 gets the same security headers from
// security-headers.mjs.
import site from "../site.config.json";
import { movedTo } from "./security-headers.mjs";

const target = new URL(site.iconsOrigin);
const redirectHosts = new Set(site.redirectHosts);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (redirectHosts.has(url.host) && url.host !== target.host) {
      return movedTo(`${target.origin}${url.pathname}${url.search}`);
    }
    return env.ASSETS.fetch(request);
  },
};
