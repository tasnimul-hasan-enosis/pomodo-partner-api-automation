/**
 * Runs every k6 script that still has at least one unblocked test case.
 * One script per case: k6/group-NN/<id>.js, with the header comment  // @tc <id>
 * Needs the k6 binary (https://grafana.com/docs/k6/latest/set-up/install-k6/).
 * Usage: npm run test:perf [-- --group=06]
 */
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { env } from '../src/config/env';
import { extractTcIds, getTestCase, openBlockersFor, RESULTS_DIR, ROOT } from '../src/testcases/registry';
import { groupFilter } from './lib/cli';

const K6_DIR = path.join(ROOT, 'k6');
const OUT = path.join(RESULTS_DIR, 'k6');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const group = groupFilter();
const scripts = fs
  .readdirSync(K6_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^group-\d+$/.test(d.name) && (!group || d.name === group))
  .flatMap((d) =>
    fs
      .readdirSync(path.join(K6_DIR, d.name))
      .filter((f) => f.endsWith('.js'))
      .map((f) => `${d.name}/${f}`),
  )
  .sort();

const hasK6 = spawnSync('k6', ['version'], { shell: process.platform === 'win32' }).status === 0;
let failed = false;
let ran = 0;

for (const script of scripts) {
  const header =
    fs
      .readFileSync(path.join(K6_DIR, script), 'utf8')
      .split('\n')
      .find((l) => l.startsWith('// @tc')) ?? '';
  const ids = extractTcIds(header);
  const runnable = ids.filter((id) => openBlockersFor(getTestCase(id)!).length === 0);
  if (!runnable.length) {
    console.log(`[k6] skip ${script} (${ids.join(', ')} blocked)`);
    continue;
  }
  if (!hasK6) {
    console.error('[k6] k6 binary not found. Install it: https://grafana.com/docs/k6/latest/set-up/install-k6/');
    process.exit(1);
  }
  const e = process.env;
  const vars: Record<string, string | undefined> = {
    // Host only: env.apiBaseUrl drops a pasted endpoint path, so k6 does not request /api/v1/partners/inventory twice.
    API_BASE_URL: env.apiBaseUrl,
    API_KEY: e.API_KEY_A,
    API_KEY_RATE_LIMIT: e.API_KEY_RATE_LIMIT,
    API_KEYS: e.API_KEYS,
    API_KEY_5000: e.API_KEY_5000,
    STORES: e.STORES,
    SPREAD_SECONDS: e.SPREAD_SECONDS,
  };
  const args = [
    'run',
    // QA only: the QA certificate is expired / mismatched (as Playwright's ignoreHTTPSErrors). Remove once reissued.
    '--insecure-skip-tls-verify',
    `k6/${script}`,
    ...Object.entries(vars)
      .filter(([, v]) => v)
      .flatMap(([k, v]) => ['-e', `${k}=${v}`]),
  ];
  console.log(`[k6] running ${script}`);
  ran++;
  if (spawnSync('k6', args, { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' }).status !== 0) failed = true;
}
console.log(`[k6] done: ${ran} script(s) executed`);
process.exit(failed ? 1 : 0);
