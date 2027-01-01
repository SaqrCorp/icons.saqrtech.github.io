import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const PACKAGES = ['core', 'react', 'saqr-icons', 'svelte'];
const LICENCES = ['LICENSE-MIT', 'LICENSE-CC-BY-4.0', 'LICENSE-LUCIDE', 'NOTICE'];

// npm silently skips a `files` entry that does not exist, so a published
// tarball can carry no licence text while the manifest promises three.
test('every package ships the licence texts its manifest lists', () => {
  for (const name of PACKAGES) {
    const dir = join(root, 'packages', name);
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    assert.ok(manifest.license, `${name}: no license field`);
    for (const file of LICENCES) {
      assert.ok(
        existsSync(join(dir, file)),
        `${name}: ${file} is missing from the package directory, so npm pack leaves it out`
      );
      assert.ok(
        manifest.files?.includes(file),
        `${name}: ${file} is not in the files list`
      );
    }
  }
});

test('the package copies match the repository copies', () => {
  for (const file of LICENCES) {
    const source = readFileSync(join(root, file), 'utf8');
    for (const name of PACKAGES) {
      assert.equal(
        readFileSync(join(root, 'packages', name, file), 'utf8'),
        source,
        `${name}: ${file} differs from the repository copy`
      );
    }
  }
});
