import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Resolve every suite against the same release, including lazy imports of the 3D world.
const app = new URL('../apps/cove/cozy-cove/', import.meta.url);
const { version } = JSON.parse(readFileSync(new URL('package.json', app), 'utf8'));
const root = new URL('versions/' + version + '/package/', app);
const manifest = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'));
assert.equal(manifest.version, version);
assert.equal(manifest.app, 'cozy-cove');

export const loadModule = (path) => import(new URL(path, root));
