// COVE_ROOT must point to a Cove checkout with the phone browser fixture.
import { existsSync, realpathSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = realpathSync(
  resolve(
    process.env.COVE_ROOT || fileURLToPath(new URL('../../../../../../cove', import.meta.url)),
    'services/local-service',
  ),
);
if (!existsSync(join(root, 'internal/phoneweb')))
  throw Error('Set COVE_ROOT to a Cove checkout with phone pairing (tested with beta.28).');
const local = (name) => fileURLToPath(new URL(name, import.meta.url));
// Set SETBOOK_PREVIOUS_PACKAGE to exercise an in-place upgrade between workouts.
const previous = process.env.SETBOOK_PREVIOUS_PACKAGE;
const temp = mkdtempSync(join(tmpdir(), 'setbook-paired-'));
try {
  const overlay = join(temp, 'overlay.json');
  writeFileSync(
    overlay,
    JSON.stringify({ Replace: { [join(root, 'internal/phone/setbook_test.go')]: local('paired_test.go') } }),
  );
  const result = spawnSync(
    'go',
    [
      'test',
      '-overlay',
      overlay,
      '-v',
      '-count=1',
      previous ? '-timeout=120s' : '-timeout=70s',
      '-run',
      '^TestSetbookPaired$',
      './internal/phone',
    ],
    {
      cwd: root,
      stdio: 'inherit',
      env: {
        ...process.env,
        COVE_DATA_DIR: temp,
        SETBOOK_PACKAGE: resolve(process.env.SETBOOK_PACKAGE || local('../../versions/0.2.2/package')),
        SETBOOK_PREVIOUS_PACKAGE: previous ? resolve(previous) : '',
        SETBOOK_CLIENT: local('client.mjs'),
      },
    },
  );
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(temp, { recursive: true, force: true });
}
