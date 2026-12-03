/**
 * Regenerates artifacts/traceability-matrix.md. test_cases/Test-Cases.md is NEVER modified (it stays in the
 * agreed format and is edited by people only). For every case the matrix shows:
 *  - Status      Ready / Blocked (...)   from blockers.json + test-case-meta.json
 *  - Automation  Automated when the case's automation file exists (see automationPathFor in the registry)
 *  - Last result merged from the Playwright JSON (UI, API, E2E) and the k6 summaries (previous value kept when not re-run)
 * It also prints newly unblocked cases, ready-but-not-automated cases, automation files without a case, and failures.
 */
import fs from 'fs';
import path from 'path';
import {
  ARTIFACTS_DIR,
  automationPathFor,
  extractTcIds,
  groupIdOf,
  loadBlockers,
  loadTestCases,
  openBlockersFor,
  RESULTS_DIR,
  ROOT,
} from '../src/testcases/registry';

type Result = 'Passed' | 'Failed' | 'Skipped';
const rank: Record<Result, number> = { Failed: 3, Passed: 2, Skipped: 1 };
const results = new Map<string, { result: Result; at: string }>();

/**
 * Remembers a result for a case; a worse result (Failed > Passed > Skipped) replaces a better one.
 * @param id - Case ID.
 * @param result - Result found in one report.
 * @param at - Date of the report (YYYY-MM-DD).
 */
function record(id: string, result: Result, at: string): void {
  const prev = results.get(id);
  if (!prev || rank[result] > rank[prev.result]) results.set(id, { result, at });
}

/**
 * Reads a JSON file below the repository root.
 * @param rel - Repository-relative path.
 * @returns The parsed JSON, or undefined when the file does not exist.
 */
function readJson(rel: string): any | undefined {
  const file = path.join(ROOT, rel);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined;
}

/**
 * Gives the last-modified date of a file below the repository root.
 * @param rel - Repository-relative path.
 * @returns The date as YYYY-MM-DD.
 */
function dateOf(rel: string): string {
  return fs.statSync(path.join(ROOT, rel)).mtime.toISOString().slice(0, 10);
}

/**
 * Lists the files below a folder.
 * @param dir - Absolute folder path.
 * @returns Absolute file paths; empty when the folder does not exist.
 */
function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

const REL_RESULTS = path.relative(ROOT, RESULTS_DIR).split(path.sep).join('/');

// ---- 1. collect results ---------------------------------------------------------------------------
const pwFile = `${REL_RESULTS}/playwright-results.json`;
const pw = readJson(pwFile);
if (pw) {
  const at = dateOf(pwFile);
  const visit = (suite: any): void => {
    (suite.specs ?? []).forEach((spec: any) => {
      const ids = extractTcIds(spec.title);
      (spec.tests ?? []).forEach((t: any) => {
        const r: Result = t.status === 'skipped' ? 'Skipped' : t.status === 'unexpected' ? 'Failed' : 'Passed';
        ids.forEach((id) => record(id, r, at));
      });
    });
    (suite.suites ?? []).forEach(visit);
  };
  (pw.suites ?? []).forEach(visit);
}

for (const f of walk(path.join(RESULTS_DIR, 'k6')).filter((x) => x.endsWith('.json'))) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  const at = dateOf(rel);
  for (const r of readJson(rel).results ?? []) record(r.tc, r.passed ? 'Passed' : 'Failed', at);
}

// ---- 2. compare with the previous matrix -------------------------------------------------------------
const MATRIX = path.join(ARTIFACTS_DIR, 'traceability-matrix.md');
interface Prev {
  status: string;
  lastResult: string;
  lastRun: string;
}
const previous = new Map<string, Prev>();
if (fs.existsSync(MATRIX)) {
  for (const line of fs.readFileSync(MATRIX, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
    const c = line.split('|').map((x) => x.trim());
    // | ID | Title | Layer | Prio | Group | Status | Automation | Last result | Last run |
    if (c.length >= 10 && /^\d{2}-/.test(c[1])) previous.set(c[1], { status: c[6], lastResult: c[8], lastRun: c[9] });
  }
}

const cfg = loadBlockers();
const cases = loadTestCases(true);
const newlyUnblocked: string[] = [];
const readyNotAutomated: string[] = [];
const expectedFiles = new Set<string>();
const rows = cases.map((tc) => {
  const open = openBlockersFor(tc, cfg);
  const status = open.length ? `Blocked (${open.join(', ')})` : 'Ready';
  const file = automationPathFor(tc);
  expectedFiles.add(file);
  const automation = fs.existsSync(path.join(ROOT, file)) ? 'Automated' : 'Not automated';
  const prev = previous.get(tc.id);
  const fresh = results.get(tc.id);
  let lastResult = prev?.lastResult || 'Not run';
  let lastRun = prev?.lastRun || '—';
  if (open.length) lastResult = 'Skipped (blocked)';
  else if (fresh) {
    lastResult = fresh.result;
    lastRun = fresh.at;
  } else if (/blocked/i.test(lastResult)) lastResult = 'Not run';

  if (prev?.status.startsWith('Blocked') && status === 'Ready') newlyUnblocked.push(tc.id);
  if (status === 'Ready' && automation === 'Not automated') readyNotAutomated.push(tc.id);
  return { tc, status, automation, lastResult, lastRun };
});

// automation files that belong to no case (wrong name or a removed case)
const orphans = ['tests', 'k6']
  .flatMap((d) => walk(path.join(ROOT, d)))
  .map((f) => path.relative(ROOT, f).split(path.sep).join('/'))
  .filter((f) => /\/group-\d+\/[^/]+\.(spec\.ts|js)$/.test(f) && !expectedFiles.has(f));

// ---- 3. traceability matrix ---------------------------------------------------------------------------
const n = (pred: (r: (typeof rows)[number]) => boolean): number => rows.filter(pred).length;
const lines = [
  '# Traceability matrix',
  '',
  `_Generated by \`npm run sync\` on ${new Date().toISOString()} — do not edit by hand. \`Test-Cases.md\` is never modified by the tooling._`,
  '',
  '| Metric | Count |',
  '|---|---|',
  `| Total test cases | ${rows.length} |`,
  `| Ready | ${n((r) => r.status === 'Ready')} |`,
  `| Blocked | ${n((r) => r.status.startsWith('Blocked'))} |`,
  `| Automated | ${n((r) => r.automation === 'Automated')} |`,
  `| Passed / Failed (last run) | ${n((r) => r.lastResult === 'Passed')} / ${n((r) => r.lastResult === 'Failed')} |`,
  '',
  '| ID | Title | Layer | Prio | Group | Status | Automation | Last result | Last run |',
  '|---|---|---|---|---|---|---|---|---|',
  ...rows.map(
    (r) =>
      `| ${r.tc.id} | ${r.tc.title} | ${r.tc.layer} | ${r.tc.priority} | ${groupIdOf(r.tc)} | ${r.status} | ${r.automation} | ${r.lastResult} | ${r.lastRun} |`,
  ),
  '',
];
// A hand-maintained section (the master execution matrix with defect IDs and notes) follows MANUAL_MARKER; keep it.
const MANUAL_MARKER = '<!-- manual-section: kept by npm run sync -->';
const previousText = fs.existsSync(MATRIX) ? fs.readFileSync(MATRIX, 'utf8') : '';
const manual = previousText.includes(MANUAL_MARKER) ? previousText.slice(previousText.indexOf(MANUAL_MARKER)) : '';
fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
fs.writeFileSync(MATRIX, lines.join('\n') + (manual ? `\n${manual}` : ''));

// ---- 4. console summary ----------------------------------------------------------------------------------
console.log(
  `[sync] ${rows.length} test cases | ready ${n((r) => r.status === 'Ready')} | blocked ${n((r) => r.status.startsWith('Blocked'))} | automated ${n((r) => r.automation === 'Automated')}`,
);
if (newlyUnblocked.length) console.log(`[sync] NEWLY UNBLOCKED (review & run): ${newlyUnblocked.join(', ')}`);
if (readyNotAutomated.length) console.log(`[sync] READY BUT NOT AUTOMATED (write the automation): ${readyNotAutomated.join(', ')}`);
if (orphans.length) console.log(`[sync] WARNING automation files without a test case (rename or remove): ${orphans.join(', ')}`);
const failed = rows.filter((r) => r.lastResult === 'Failed').map((r) => r.tc.id);
if (failed.length) console.log(`[sync] FAILED in last run (see artifacts/test-results/draft-bug-reports/INDEX.md): ${failed.join(', ')}`);
