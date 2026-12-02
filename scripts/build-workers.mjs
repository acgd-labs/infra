import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const apps = ['finance', 'health', 'journal', 'landing'];
for (const app of apps) {
  const outdir = resolve(root, '.build', app);
  rmSync(outdir, { recursive: true, force: true });
  mkdirSync(outdir, { recursive: true });
  const result = spawnSync(process.execPath, [
    resolve(root, 'node_modules/wrangler/bin/wrangler.js'),
    'deploy',
    '--config', `apps/${app}/wrangler.jsonc`,
    '--dry-run', '--outdir', outdir
  ], { cwd: root, stdio: 'inherit', env: { ...process.env, NO_COLOR: '1' } });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
