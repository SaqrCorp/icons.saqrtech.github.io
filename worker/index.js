// The catalogue is static assets. This script runs only for the page addresses
// in wrangler.jsonc `assets.run_worker_first`. A page requested (GET or HEAD) on a
// host listed in `redirectHosts` (site.config.json) moves to `iconsOrigin` with a
// 301 cached an hour (move.mjs). Every
// other path, /generated/ included, is served as before on every host, because
// other sites and apps link to those files. `redirectHosts` names the old
// workers.dev host now that the custom domain answers
// (docs/LAUNCH-RUNBOOK.md). The pages it passes to env.ASSETS.fetch get the
// _headers rules; its own 301 gets the same security headers from
// security-headers.mjs.
import site from "../site.config.json";
import { moveFor } from "./move.mjs";

export default {
  async fetch(request, env) {
    return moveFor(request, site) ?? env.ASSETS.fetch(request);
  },
};
