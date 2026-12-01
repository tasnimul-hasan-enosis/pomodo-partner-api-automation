import { getTestCase } from './registry';

/**
 * Builds the Playwright test title from the Markdown test case: "[01-PAI-TAB-01] <title>".
 * Fails at collection time if a spec uses an ID that is not in test_cases/Test-Cases.md,
 * so code and test cases can never drift apart.
 * @param id - Case ID such as 01-PAI-TAB-01.
 * @returns The title to pass to `test(...)`.
 * @throws Error when the ID does not exist in Test-Cases.md.
 */
export function tc(id: string): string {
  const found = getTestCase(id);
  if (!found) throw new Error(`Unknown test case ${id}. Add it to test_cases/Test-Cases.md before automating it.`);
  return `[${id}] ${found.title}`;
}
