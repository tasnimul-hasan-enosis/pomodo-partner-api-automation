/** Runs Playwright (API, UI, E2E) -> k6 -> draft reports -> sync. Continues on failure and exits non-zero at the end. */
import { spawnSync } from 'child_process';
import path from 'path';

const ROOT = path.resolve(__dirname, '..');
const steps: [string, string[]][] = [
  ['API + UI + E2E (Playwright)', ['run', 'test:e2e']],
  ['Performance (k6)', ['run', 'test:perf']],
  ['Performance draft bug reports', ['run', 'bugs:k6']],
  ['Sync traceability matrix', ['run', 'sync']],
];

let failed = 0;
for (const [name, args] of steps) {
  console.log(`\n========== ${name} ==========`);
  const r = spawnSync('npm', args, { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' });
  if (r.status !== 0) {
    failed++;
    console.error(`>> ${name} reported failures`);
  }
}
process.exit(failed ? 1 : 0);
