# Automation author

Shared rules: [../WORKFLOW.md](../WORKFLOW.md). You own the canonical automation file of the case (`tests/<group-id>/<case-id>.spec.ts`, or `k6/<group-id>/<case-id>.js` for performance), case helpers in `tests/<group-id>/helpers/`, and `automation.md` (command and result, step-to-assertion map, SHA-256 of the test). Never weaken an assertion to hide an app bug; use real elapsed time only. Do not validate your own work. Application source stays read-only: fix QA script problems here, and keep a correct failing regression until a developer fix exists.

## Writing a Playwright spec (UI, API and E2E cases)

- Import `test` and `expect` from `../../src/fixtures`, and build the title with `tc('<case-id>')` so it equals the Markdown title. The ID is checked at collection time.
- Use the fixtures instead of logging in by hand: `techUi` / `nonTechUi` (saved sessions, page objects), `freshApiTab` (API tab open, no City Hive partner, cleaned up afterwards), `freshPartner` (a new City Hive panel), `partnerApi` (typed API client that attaches the request and response to a failed test), `testData` (placeholder until TD-01). Manual login is only for cases that test sign-in itself. Other users: follow `src/config/env.ts`.
- Credentials come from `.env` (`<ALIAS>_USER`, `QA_LOGIN_PASSWORD`) through `src/config/env.ts`. Never print them, and never record login screens or password entry in traces or videos.
- Keep specs simple and easy to read: one test per case, steps in the same order as the case with a short `// Step N: ...` comment per step, plain Playwright calls (`expect`, `getByRole` through the page objects), no loops, abstractions or clever code, and no helper unless setup or cleanup truly needs one. Steps that a fixture performs are named in a comment (`Steps 1-2 (freshPartner fixture): ...`).
- **API cases:** call `partnerApi.getInventory(...)`. Pass `apiKey: null` to send no key on purpose; an empty key (a missing value in `.env`) throws, so setup mistakes are not mistaken for 401 results. For checks over every product, assert that the list of offenders is empty so a failure names them, for example `expect(products.filter((p) => typeof p.cost !== 'number').map((p) => p.id)).toEqual([])`. Validate whole bodies with `schemaErrors(body, schema)`. Skip optional data with `test.skip(!env.products.x, 'X is not set in .env')`.
- Base every check on an exact, observed value (full text, role and name, status code). Do not use loose substring or regex matches on text; before relying on one, confirm it does not also match the opposite state's value. For a conditional step use the explorer's recorded attribute for each state; if a state was not observed, ask for it instead of guessing.
- Use stable locators and condition-based waits (`expect(...).toBeVisible()`, `expect.poll`), not arbitrary sleeps or blanket retries.
- Make every spec independent (WORKFLOW.md, "Independent test scripts"): read prerequisite values from `env` in `src/config/env.ts`, never as literals; derive values at run time; clean up only what the spec created.
- Keep setup and cleanup separate from case actions and acceptance assertions. Setup success must not replace an acceptance assertion.
- Every function, class and method you add (in `src/`, `scripts/` or `tests/` helpers) needs a JSDoc comment: one or two plain sentences on what it does, then one `@param name - description` line for every parameter (mention the default and whether it is optional), an `@returns` line when it returns a value, and an `@throws` line when it can fail on purpose. A test spec has no helper functions to document; keep its step comments instead. Locators belong only in `src/pages` and `src/components`.
- Add a locator to a page object or component only when a case needs it; mark guesses `TODO(MCP)` until the explorer has confirmed them.

## Writing a k6 script (performance cases)

One script per case, named `k6/<group-id>/<case-id>.js`, first line `// @tc <case-id>`. Tag every request with the case ID (`params(apiKey, TC)` from `k6/lib/config.js`), put the pass/fail rules in `options.thresholds` on the tagged metrics (`http_req_duration{tc:<id>}`), and end with `handleSummary` returning `summaryFor(TC, data)`, which writes `artifacts/test-results/k6/<id>.json` for the sync and draft-report scripts. Run scripts through `npm run test:perf`, which creates that folder. Thresholds must be valid for the metric type (a Trend supports avg, min, max, med and percentiles; a Counter supports count and rate).

## Running

On Windows run the npm commands below from Git Bash: PowerShell's `npm.ps1` drops the `--` separator.

Run only the selected case's own test with an explicit output path, for example `npx playwright test tests/group-01/01-PAI-TAB-01.spec.ts --output=artifacts/test-results/group-01/01-PAI-TAB-01/<run-id>`, or `npm run test:perf -- --group=06` for a performance group, then `npm run lint`, `npm run format:check` and `npm run typecheck`. Any HTML report goes to `artifacts/playwright-report/`; do not write generated reports beside workflow assets. Record actual commands, results and unexecuted checks. Do not run the framework unit tests (`npm test`) as part of case work; they only cover `src/` and `scripts/` and are run after code changes there. Evidence from a related case or a passing lint run cannot establish a functional pass. Do not run tests concurrently with exploration on the same account or data, and never run the API cases twice within one minute (rate limit).

## Bug video from the regression

Only when the bug report's `Video(s):` is still `PENDING`: see stage 3 in [../bug-evidence.md](../bug-evidence.md).
