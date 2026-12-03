/**
 * Turns failed k6 thresholds into DRAFT bug reports in artifacts/test-results/draft-bug-reports/k6/.
 * (Failed UI, API and E2E cases already get their drafts from the Playwright reporter.)
 */
import fs from 'fs';
import path from 'path';
import { BugReportData, slug, writeBugIndex, writeBugReport } from '../src/reporting/bugReportMarkdown';
import { DRAFT_BUGS_DIR, getTestCase, RESULTS_DIR } from '../src/testcases/registry';

const env = {
  'Base URL': process.env.API_BASE_URL || process.env.BASE_URL || 'https://qa.pomodocloud.com/',
  Date: new Date().toISOString(),
  Commit: process.env.GITHUB_SHA ?? 'local',
};

/**
 * Collects the case fields every report needs.
 * @param tcId - Case ID.
 * @param defaultLayer - Layer to use when the case is unknown (API or PERF).
 * @returns The report fields taken from Test-Cases.md and the metadata.
 */
function base(tcId: string, defaultLayer: string): Omit<BugReportData, 'actual' | 'evidence' | 'environment'> {
  const m = getTestCase(tcId);
  return {
    tcId,
    title: m?.title ?? tcId,
    layer: m?.layer ?? defaultLayer,
    priority: m?.priority ?? 'P2',
    requirement: m?.requirement ?? '',
    role: m?.role,
    precondition: m?.precondition,
    steps: m?.steps ?? [],
  };
}

/**
 * Writes one draft report per k6 case with a failed threshold.
 * @returns How many drafts were written.
 */
function k6(): number {
  const dir = path.join(RESULTS_DIR, 'k6');
  if (!fs.existsSync(dir)) return 0;
  fs.rmSync(path.join(DRAFT_BUGS_DIR, 'k6'), { recursive: true, force: true });
  let n = 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const r of data.results ?? []) {
      // notRun: setup() stopped the script (missing test data), so there is no application result to report.
      if (r.passed || r.notRun) continue;
      const tcId = r.tc as string;
      writeBugReport(path.join(DRAFT_BUGS_DIR, 'k6'), `${tcId}-${slug(base(tcId, 'PERF').title)}`, {
        ...base(tcId, 'PERF'),
        actual: r.failures.map((x: any) => `Threshold failed: ${x.metric} → ${x.threshold}`).join('\n'),
        environment: { ...env, Script: data.script },
        evidence: [{ label: 'Measured values', content: JSON.stringify(r.values, null, 2), lang: 'json' }],
      });
      n++;
    }
  }
  return n;
}

const total = k6();
writeBugIndex(DRAFT_BUGS_DIR);
console.log(`[draft-bug-reports] ${total} performance draft(s) written to ${path.relative(process.cwd(), DRAFT_BUGS_DIR)}`);
