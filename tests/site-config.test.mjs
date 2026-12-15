// site.config.json is the one place for the catalogue's host, the Saqr Tech
// website, the contact email and the operator. Files that cannot read it keep
// the values as literals; these tests keep those literals in step with it.
// docs/LAUNCH-RUNBOOK.md lists the files.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = path.resolve(".");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
const iconsHost = new URL(site.iconsOrigin).host;
const companyHost = new URL(site.companyOrigin).host;
const repoUrl = new URL(site.repository);
const repoPath = `${repoUrl.host}${repoUrl.pathname}`;

// Files that name the catalogue's address as a literal.
const HOST_LITERALS = [
  "README.md",
  "NOTICE",
  "package.json",
  "packages/core/package.json",
  "packages/core/README.md",
  "packages/react/package.json",
  "packages/svelte/package.json",
  "packages/saqr-icons/package.json",
  "packages/saqr-icons/README.md",
  "docs/DEPENDENCIES.md",
  "docs/LICENSING.md",
  "docs/RELEASES.md",
  "docs/TRADEMARKS.md",
  "docs/USAGE.md",
];

// Files that give an email as a literal, and the site.config.json key each one follows.
const EMAIL_LITERALS = {
  ".github/SECURITY.md": "securityEmail",
  ".github/CODE_OF_CONDUCT.md": "contactEmail",
};

// A host on a free Cloudflare or GitHub address.
const FREE_HOST = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:workers\.dev|github\.io)\b/gi;

// Wording that claims a registered company. The operator's name lives only in
// site.config.json.
const ENTITY_WORDING = [/Software and Technology/i, /لتطوير البرمجيات/, /\bLLC\b/, /\bLtd\b/];

function read(file) {
  return fs.readFileSync(path.join(ROOT, file), "utf8");
}

function textFiles(dir) {
  const entries = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true });
  return entries.flatMap((entry) => {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) return textFiles(rel);
    return /\.(md|ts|html|json|txt|xml|yml)$/.test(entry.name) ? [rel] : [];
  });
}

test("site.config.json has every value", () => {
  for (const key of ["iconsOrigin", "companyOrigin", "communityOrigin"]) {
    assert.ok(site[key].startsWith("https://"), `${key} must be https`);
    assert.equal(site[key], new URL(site[key]).origin, `${key} must be an origin, no path`);
  }
  for (const key of ["contactEmail", "securityEmail"]) {
    assert.match(site[key], /^[^@\s]+@[^@\s]+\.[^@\s]+$/, `${key} must be an email`);
  }
  assert.ok(site.operator.en.trim() && site.operator.ar.trim(), "operator needs en and ar");
  assert.ok(Array.isArray(site.redirectHosts));
  for (const host of site.redirectHosts) {
    assert.match(host, /^[a-z0-9.-]+$/, `redirectHosts takes bare host names, not ${host}`);
    assert.notEqual(host, iconsHost, "iconsOrigin's own host must not redirect");
  }
});

test("literal hosts match site.config.json", () => {
  for (const file of HOST_LITERALS) {
    const text = read(file).replaceAll(repoPath, "");
    assert.ok(text.includes(iconsHost), `${file} does not name ${iconsHost}`);
    for (const host of text.match(FREE_HOST) ?? []) {
      assert.ok(
        host === iconsHost || host === companyHost,
        `${file} names ${host}; site.config.json has ${iconsHost} and ${companyHost}`,
      );
    }
  }
});

test("literal emails match site.config.json", () => {
  for (const [file, key] of Object.entries(EMAIL_LITERALS)) {
    const emails = read(file).match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [];
    assert.ok(emails.includes(site[key]), `${file} must give ${site[key]}`);
    for (const email of emails) {
      assert.equal(email, site[key], `${file} gives ${email}`);
    }
  }
});

test("no file claims a registered company", () => {
  const files = [
    "README.md",
    "NOTICE",
    "LICENSE-MIT",
    "website/index.html",
    "website/ar/index.html",
    "website/legal/index.html",
    "website/ar/legal/index.html",
    "website/404.html",
    ...textFiles("docs"),
    ...textFiles(".github"),
    ...textFiles("website/src"),
    ...textFiles("website/public"),
  ];
  for (const file of files) {
    const text = read(file);
    for (const pattern of ENTITY_WORDING) {
      assert.doesNotMatch(text, pattern, `${file} matches ${pattern}`);
    }
  }
});
