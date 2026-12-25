import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const peers = Object.entries(pkg.peerDependencies).filter(([name]) => name.startsWith('@deepseek-ai/dsh-'));
// DSH installs use includePrerelease:true on engines.dsh. npm uses the
// default rule for direct peer installation, so include lower-only branches
// for already published prerelease tuples without making them host allowlists.
const FLOOR = '>=0.2.1-rc.3';
const RANGE = '>=0.2.1-rc.3 || >=0.2.2-0 || >=0.2.3-0 || >=0.3.0-0 || >=0.4.0-0';
const CORDIS_RANGE = '>=4.0.5 <5 || >=4.2.0-alpha.3 <5 || >=4.2.2-alpha.3 <5';

test('Core peers, host floor and lockfile stay synchronized', () => {
  assert.ok(peers.length >= 8, 'Core peer packages are declared');
  for (const [name, range] of peers) assert.equal(range, RANGE, name);
  assert.equal(pkg.engines.dsh, FLOOR);
  const entry = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8')).packages[''];
  assert.deepEqual(entry.engines, pkg.engines);
  assert.deepEqual(entry.peerDependencies, pkg.peerDependencies);
});

test('host floor admits later stable and prerelease versions, but not older hosts', () => {
  for (const version of ['0.2.1-rc.3', '0.2.2-rc.5', '0.2.3-alpha.4', '0.3.0-rc.5', '0.4.0-alpha.1', '0.4.1-alpha.1', '2.0.0']) {
    assert.ok(semver.satisfies(version, FLOOR, { includePrerelease: true }), version);
  }
  for (const version of ['0.2.1-rc.2', '0.2.0', '0.2.1-alpha.9']) {
    assert.ok(!semver.satisfies(version, FLOOR, { includePrerelease: true }), version);
  }
});

test('ordinary npm peer resolution covers known prerelease tuples and future stable versions', () => {
  for (const version of ['0.2.1-rc.3', '0.2.2-rc.5', '0.2.3-alpha.4', '0.3.0-rc.5', '0.4.0-alpha.1', '0.5.0', '2.0.0']) {
    assert.ok(semver.satisfies(version, RANGE), version);
  }
  assert.ok(!semver.satisfies('0.2.1-rc.2', RANGE));
  // Default npm prerelease matching still needs a comparator on that tuple.
  assert.ok(!semver.satisfies('0.5.0-alpha.1', RANGE));
  assert.ok(semver.satisfies('0.5.0-alpha.1', FLOOR, { includePrerelease: true }));
});

test('Cordis peers cover released host runtimes while retaining the major ABI boundary', () => {
  assert.equal(pkg.peerDependencies['@deepseek-ai/cordis'], CORDIS_RANGE);
  for (const version of ['4.0.5', '4.2.0-alpha.3', '4.2.0-alpha.4', '4.2.0', '4.2.1', '4.2.2-alpha.3']) {
    assert.ok(semver.satisfies(version, CORDIS_RANGE), version);
  }
  assert.ok(!semver.satisfies('4.0.4', CORDIS_RANGE));
  assert.ok(!semver.satisfies('5.0.0', CORDIS_RANGE));
});
