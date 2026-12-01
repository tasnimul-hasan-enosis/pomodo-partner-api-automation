/**
 * Runs one group of test cases with the right tool(s), then writes draft bug reports and syncs the matrix.
 * Usage: npm run test:group -- 03        (or --group=03)
 * UI, API and E2E groups run with Playwright; performance groups run with k6.
 */
import { spawnSync } from 'child_process';
import { loadTestCases, groupIdOf, ROOT } from '../src/testcases/registry';
import { groupFilter } from './lib/cli';

/**
 * Runs one npm script and reports whether it succeeded.
 * @param args - Arguments for `npm`, for example ['run', 'test:api', '--', '--group=03'].
 * @returns True when the command exited with code 0.
 */
function npm(args: string[]): boolean {
  console.log(`\n$ npm ${args.join(' ')}`);
  return spawnSync('npm', args, { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' }).status === 0;
}

const positional = process.argv.slice(2).find((a) => /^\d+$/.test(a));
const group = groupFilter(positional ? [`--group=${positional}`] : undefined);
if (!group) {
  console.error('Usage: npm run test:group -- 03   (group number from test_cases/Test-Cases.md)');
  process.exit(2);
}

const layers = new Set(
  loadTestCases()
    .filter((t) => groupIdOf(t) === group)
    .map((t) => t.layer),
);
if (!layers.size) {
  console.error(`No cases found for ${group}`);
  process.exit(2);
}

let ok = true;
if (layers.has('UI') || layers.has('API') || layers.has('E2E')) ok = npm(['exec', '--', 'playwright', 'test', `tests/${group}`]) && ok;
if (layers.has('PERF')) ok = npm(['run', 'test:perf', '--', `--group=${group}`]) && ok;
npm(['run', 'bugs:k6']);
npm(['run', 'sync']);
process.exit(ok ? 0 : 1);
