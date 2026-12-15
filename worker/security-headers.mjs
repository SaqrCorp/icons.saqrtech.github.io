// The headers website/public/_headers sets on every file (its /* block).
// env.ASSETS.fetch answers carry them already, but a response this script makes
// itself, the 301 in index.js, gets nothing from _headers, so it sets these.
// tests/website.test.mjs keeps the two lists equal.
export const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "X-Frame-Options": "DENY",
  "Cross-Origin-Opener-Policy": "same-origin",
};

/** A permanent redirect to `location` with the site's security headers. */
export function movedTo(location) {
  return new Response(null, { status: 301, headers: { Location: location, ...SECURITY_HEADERS } });
}
