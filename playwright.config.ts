import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';
import { groupIdOf, loadTestCases } from './src/testcases/registry';

/**
 * Which group folders hold which kind of spec. Derived from the layer of each case in Test-Cases.md,
 * so a new group needs no change here.
 * @param layers - Layers to collect (for example ['API']).
 * @returns Glob patterns for the spec files of those groups.
 */
function specsOf(layers: string[]): string[] {
  const groups = new Set(
    loadTestCases()
      .filter((t) => layers.includes(t.layer))
      .map(groupIdOf),
  );
  return [...groups].map((g) => `**/${g}/*.spec.ts`);
}

export default defineConfig({
  testDir: './tests',
  outputDir: 'artifacts/test-results/playwright',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // Serial on purpose: UI/E2E tests add and remove the same City Hive panel of one location, and the
  // API cases share one key with a 60 requests per minute limit. Raise workers only with dedicated accounts.
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'artifacts/playwright-report', open: 'never' }],
    ['json', { outputFile: 'artifacts/test-results/playwright-results.json' }],
    // Writes one DRAFT Markdown bug report per failed test (+ screenshot / video / trace / API evidence)
    ['./src/reporting/bugReportReporter.ts', { outputDir: 'artifacts/test-results/draft-bug-reports/playwright' }],
  ],
  use: {
    baseURL: env.baseUrl,
    // Evidence for bug reports
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      // API cases (groups 03, 04): no browser and no login needed.
      name: 'api',
      testMatch: specsOf(['API']),
    },
    {
      // UI and end-to-end cases (groups 01, 02, 05): Chromium only (agreed), after the login setup.
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testMatch: specsOf(['UI', 'E2E']),
    },
  ],
});
