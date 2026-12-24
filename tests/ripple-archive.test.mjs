import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const window = {};
const encoder = new URL('../apps/cove/ripple/encoder.js', import.meta.url);
runInNewContext(readFileSync(encoder, 'utf8'), { window, Blob, TextEncoder });
const { zip } = window.RippleEncoder;

test('Offline ZIP preserves image order and exact bytes for standard unzip readers', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ripple-archive-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'prints.zip');
  const names = ['Ripple-Pair.png', 'Ripple-Left.png', 'Ripple-Right.png'];
  const files = names.map((name, i) => ({
    name,
    blob: new Blob([Uint8Array.of(137, 80, 78, 71, 0, i, 255), name], { type: 'image/png' }),
  }));
  const archive = await zip(files);
  assert.equal(archive.type, 'application/zip');
  const bytes = Buffer.from(await archive.arrayBuffer());
  assert.equal(bytes.readUInt16LE(8), 0);
  writeFileSync(path, bytes);
  execFileSync('unzip', ['-tq', path]);
  const list = execFileSync('unzip', ['-Z1', path], { encoding: 'utf8' });
  assert.deepEqual(list.trim().split('\n'), names);
  for (const { name, blob } of files) {
    assert.deepEqual(execFileSync('unzip', ['-p', path, name]), Buffer.from(await blob.arrayBuffer()));
  }
});

test('Offline ZIP bounds entry count and rejects unsafe or duplicate names', async () => {
  const entry = { name: 'Ripple.png', blob: new Blob(['test']) };
  await assert.rejects(zip([]));
  await assert.rejects(zip(Array(4).fill(entry)));
  await assert.rejects(zip([entry, { ...entry, name: 'ripple.png' }]));
  await assert.rejects(zip([{ ...entry, name: '../escape.png' }]));
});
