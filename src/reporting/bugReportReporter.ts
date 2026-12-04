import fs from 'fs';
import path from 'path';
import type { FullConfig, Reporter, TestCase, TestResult, TestStep } from '@playwright/test/reporter';
import { BugAttachments, slug, writeBugIndex, writeBugReport } from './bugReportMarkdown';
import { env } from '../config/env';
import { DRAFT_BUGS_DIR, extractTcIds, getTestCase } from '../testcases/registry';

/**
 * Playwright reporter: one Markdown bug report per failed test with screenshot, video and trace.
 * Reports are only written for the final attempt, so flaky tests that pass on retry are ignored.
 */
export default class BugReportReporter implements Reporter {
  private readonly outDir: string;
  private count = 0;

  /**
   * Creates the reporter.
   * @param options - Reporter options from playwright.config.ts (optional).
   * @param options.outputDir - Folder for the draft reports (default: artifacts/test-results/draft-bug-reports/playwright).
   */
  constructor(options: { outputDir?: string } = {}) {
    this.outDir = path.resolve(options.outputDir ?? path.join(DRAFT_BUGS_DIR, 'playwright'));
  }

  /**
   * Clears the folder of draft reports at the start of a run.
   * @param _config - Playwright configuration (not used).
   */
  onBegin(_config: FullConfig): void {
    fs.rmSync(this.outDir, { recursive: true, force: true });
    fs.mkdirSync(this.outDir, { recursive: true });
  }

  /**
   * Writes a draft report when a test failed on its last attempt.
   * @param test - The finished test.
   * @param result - The result of this attempt.
   */
  onTestEnd(test: TestCase, result: TestResult): void {
    const failed = result.status === 'failed' || result.status === 'timedOut';
    // An expected failure (test.fail() for a deferred, known bug) is not a new finding: no draft.
    if (!failed || result.status === test.expectedStatus || result.retry < test.retries) return;

    const tcId = extractTcIds(test.title)[0] ?? 'UNMAPPED';
    const meta = getTestCase(tcId);
    const folder = `${tcId}-${slug(test.title.replace(/^\[[^\]]+\]\s*/, ''))}`;
    const dir = path.join(this.outDir, folder);
    const attachDir = path.join(dir, 'attachments');
    fs.mkdirSync(attachDir, { recursive: true });

    const attachments: BugAttachments = { screenshots: [], videos: [], traces: [], files: [] };
    const evidence: { label: string; content: string; lang?: string }[] = [];
    result.attachments.forEach((att, i) => {
      if (att.name === 'api-evidence' && att.body) {
        evidence.push({ label: 'API requests and responses (API key hidden)', content: att.body.toString('utf8'), lang: 'text' });
        return;
      }
      if (!att.path || !fs.existsSync(att.path)) return;
      const ext = path.extname(att.path) || '';
      const name = `${att.name}-${i}${ext}`.replace(/[^\w.-]/g, '_');
      fs.copyFileSync(att.path, path.join(attachDir, name));
      const rel = `./attachments/${name}`;
      if (att.name === 'screenshot' || att.contentType.startsWith('image/')) attachments.screenshots.push(rel);
      else if (att.name === 'video' || att.contentType.startsWith('video/')) attachments.videos.push(rel);
      else if (att.name === 'trace') attachments.traces.push(rel);
      else attachments.files.push({ label: att.name, path: rel });
    });

    const project = test.parent.project();
    const err = result.error;
    writeBugReport(path.dirname(dir), folder, {
      tcId,
      title: meta?.title ?? test.title,
      layer: meta?.layer ?? 'UI',
      priority: meta?.priority ?? 'P2',
      requirement: meta?.requirement ?? '',
      role: meta?.role,
      precondition: meta?.precondition,
      steps: meta?.steps ?? [],
      actual: [err?.message ?? 'Test failed', err?.location ? `\nat ${err.location.file}:${err.location.line}` : ''].join(''),
      executedSteps: flattenSteps(result.steps),
      attachments,
      evidence,
      environment: {
        'Base URL': String(project?.use.baseURL ?? ''),
        'API host': env.apiBaseUrl,
        Project: project?.name ?? '',
        Browser: project?.name === 'api' ? 'none (API test)' : String((project?.use as any)?.browserName ?? 'chromium'),
        Attempt: `${result.retry + 1} of ${test.retries + 1}`,
        Duration: `${(result.duration / 1000).toFixed(1)} s`,
        Date: new Date().toISOString(),
        Commit: process.env.GITHUB_SHA ?? 'local',
        'CI run': process.env.GITHUB_RUN_ID
          ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
          : 'local',
      },
    });
    this.count++;
  }

  /** Rebuilds the draft report index and prints how many reports were written. */
  onEnd(): void {
    writeBugIndex(path.dirname(this.outDir));
    if (this.count) console.log(`\n[draft-bug-reports] ${this.count} draft(s) written to ${path.relative(process.cwd(), this.outDir)}`);
  }
}

/**
 * Lists the named steps and assertions of a test as indented text lines.
 * @param steps - The steps recorded by Playwright.
 * @param depth - Indentation level (default: 0).
 * @returns One line per step, marked with a tick or a cross.
 */
function flattenSteps(steps: TestStep[], depth = 0): string[] {
  return steps
    .filter((s) => s.category === 'test.step' || s.category === 'expect')
    .flatMap((s) => [`${'  '.repeat(depth)}${s.error ? '❌' : '✅'} ${s.title}`, ...flattenSteps(s.steps, depth + 1)]);
}
