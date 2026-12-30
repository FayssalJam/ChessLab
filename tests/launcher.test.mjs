import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, copyFileSync, mkdirSync, readFileSync, rmSync, appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('le double-clic fonctionne depuis un autre dossier et réutilise les dépendances', {
  skip: process.platform !== 'darwin',
}, (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ChessLab test '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const launcher = join(dir, 'Lancer ChessLab.command');
  copyFileSync(new URL('../Lancer ChessLab.command', import.meta.url), launcher);
  for (const name of ['package.json', 'package-lock.json']) writeFileSync(join(dir, name), '{}');
  const bin = join(dir, 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'npm'), `#!/bin/sh
echo "$*" >> calls
if [ "$1" = ci ]; then
  mkdir -p node_modules/.bin
  touch node_modules/.bin/vite
  chmod +x node_modules/.bin/vite
fi
`, { mode: 0o755 });
  writeFileSync(join(bin, 'curl'), '#!/bin/sh\nexit 7\n', { mode: 0o755 });
  const start = () => {
    const run = spawnSync(launcher, ['--no-open'], {
      cwd: tmpdir(), env: { ...process.env, PATH: `${bin}:${process.env.PATH}` }, encoding: 'utf8',
    });
    assert.equal(run.status, 0, run.stderr || run.error?.message);
  };
  start();
  start();
  appendFileSync(join(dir, 'package-lock.json'), '\n');
  start();
  const calls = readFileSync(join(dir, 'calls'), 'utf8');
  assert.equal(calls.match(/^ci /gm)?.length, 2);
  assert.equal(calls.match(/^run dev .*--host localhost/gm)?.length, 3);
  assert.doesNotMatch(calls, /--open/);
});
