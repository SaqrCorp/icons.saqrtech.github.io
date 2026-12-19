// A file the build does not have, under /assets (worker/index.js). Workers Assets
// answers an unknown path there with the site's 404 page, and _headers gives that
// page the folder's year-long immutable header, so a browser keeps the 404 as long
// as it would have kept the bundle: a deploy that adds the file cannot reach a
// visitor who asked for it before it existed. The 404 stays; the header that would
// freeze it goes.
import { SECURITY_HEADERS } from "./security-headers.mjs";

/** The folder of hashed bundles, the only one _headers marks immutable. */
export const STATIC_PREFIX = "/assets/";

/** True for a request the static folder owns: its files are served as before, on every host. */
export function isStatic(request) {
  return new URL(request.url).pathname.startsWith(STATIC_PREFIX);
}

/** A 404 a cache may keep for a moment, not a year. */
export const MISSING_CACHE = "public, max-age=0, must-revalidate";

/** True when the build has no file at this address, so the answer is the 404 page. */
export function missing(answer) {
  return answer.status === 404;
}

/** That 404, with the site's security headers and without the folder's immutable one. */
export function missingFile(answer) {
  return new Response(answer.body, {
    status: 404,
    headers: {
      "Content-Type": answer.headers.get("Content-Type") ?? "text/html; charset=utf-8",
      "Cache-Control": MISSING_CACHE,
      ...SECURITY_HEADERS,
    },
  });
}
