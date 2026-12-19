# Dependencies & Provenance

Every production and development dependency in the **Saqr Icons** workspace is documented below.

| Package                              | Version           | Scope                     | License          | Justification                                                                                                                                 |
| ------------------------------------ | ----------------- | ------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `@biomejs/biome`                     | `^1.9.4`          | Root dev                  | MIT / Apache-2.0 | Single linter and formatter for TypeScript, JavaScript, and JSON                                                                              |
| `@types/node`                        | `^22.10.0`        | Root dev                  | MIT              | Node.js TypeScript type definitions                                                                                                           |
| `archiver`                           | `^7.0.1`          | Root dev                  | MIT              | Deterministic ZIP archive generation for SVG collections                                                                                      |
| `canvaskit-wasm`                     | `^0.42.0`         | Root dev                  | BSD-3-Clause     | Skia path ops that turn icon strokes into filled outlines for the icon font                                                                   |
| `svg2ttf`                            | `^6.0.3`          | Root dev                  | MIT              | Converts SVG font streams into TrueType (`.ttf`) fonts                                                                                        |
| `svgicons2svgfont`                   | `^15.0.0`         | Root dev                  | MIT              | Combines canonical SVG icons into an SVG font with PUA codepoints                                                                             |
| `svgo`                               | `^3.3.2`          | Root dev                  | MIT              | Deterministic SVG optimization preserving `viewBox` and geometry                                                                              |
| `ttf2woff`                           | `^3.0.0`          | Root dev                  | MIT              | Converts TTF font buffers into WOFF                                                                                                           |
| `ttf2woff2`                          | `^8.0.1`          | Root dev                  | MIT              | Converts TTF font buffers into WOFF2                                                                                                          |
| `typescript`                         | `^5.7.3`          | Root dev                  | Apache-2.0       | Strict TypeScript compilation (`strict: true`)                                                                                                |
| `@types/react`                       | `^19.0.0`         | `packages/react` dev      | MIT              | React TypeScript definitions for building `@saqr-tech/icons-react`                                                                            |
| `react`                              | `^19.0.0`         | `packages/react` dev/peer | MIT              | Peer runtime for React icon components                                                                                                        |
| `vite`                               | `^6.2.0`          | `website` dev             | MIT              | Static site bundler for the catalogue at `icons.saqrcorp.tech`                                                                                |
| `@fontsource-variable/inter`         | `^5.1.1`          | `website` runtime         | SIL OFL-1.1      | Self-hosts Inter for Latin body text using the Saqr Tech type system                                                                          |
| `@fontsource-variable/space-grotesk` | `^5.3.0`          | `website` runtime         | SIL OFL-1.1      | Self-hosts Space Grotesk for headings to match the Saqr Tech type system                                                                      |
| `@fontsource/cairo`                  | `^5.3.0`          | `website` runtime         | SIL OFL-1.1      | Self-hosts Cairo for native Arabic typography                                                                                                 |
| `wrangler`                           | `4.173.1` (exact) | Root dev                  | MIT / Apache-2.0 | Deploys `website/dist` and `worker/index.js`; Workers Builds' `npx wrangler deploy` and `pnpm run deploy:worker` both run this pinned version |

## CI tools

Run by `.github/workflows/`, never installed into `node_modules`. Versions are pinned in the workflow files; Dependabot updates the actions.

| Tool                        | Version                  | License          | Justification                                                                                     |
| --------------------------- | ------------------------ | ---------------- | ------------------------------------------------------------------------------------------------- |
| `@lhci/cli` (Lighthouse CI) | `0.17.0`, through `npx`  | Apache-2.0       | Lighthouse scores and layout shift for `/` and `/ar/` on every pull request (`lighthouserc.json`) |
| `lycheeverse/lychee-action` | `v2.9.0`, by commit SHA  | Apache-2.0 / MIT | Link checker: offline in CI, every link in the daily production check                             |
| `github/codeql-action`      | `v4.39.7`, by commit SHA | MIT              | CodeQL code scanning, and the upload of Scorecard results                                         |
| `ossf/scorecard-action`     | `v2.6.0`, by commit SHA  | Apache-2.0       | OpenSSF Scorecard supply-chain checks                                                             |
