# Pomodo Partner API: automation suite

Automation for the **City Hive integration, Inventory API** (`GET /api/v1/partners/inventory`) and its two admin screens. 60 test cases, automated with **Playwright** (UI, API and end-to-end) and **k6** (performance).

> New here? Read [`test-management/WORKFLOW.md`](test-management/WORKFLOW.md) first. It explains the structure, the ID rule, the roles and what to do in each situation. When a query is answered, follow [`test-management/query-answers-guide.md`](test-management/query-answers-guide.md).

| Layer       | Cases | Tool                              | Where                              |
| ----------- | ----- | --------------------------------- | ---------------------------------- |
| UI          | 15    | Playwright (Chromium)             | `tests/group-01`, `tests/group-02` |
| API         | 28    | Playwright request (no browser)   | `tests/group-03`, `tests/group-04` |
| End to end  | 11    | Playwright (UI action, API check) | `tests/group-05`                   |
| Performance | 6     | k6                                | `k6/group-06`                      |

```text
test_cases/       the cases (Test-Cases.md), their metadata and the open blockers
test-management/  workflow, roles, templates, evidence guide, QA users, coverage checklist
tests/            Playwright specs: one file per case, tests/group-NN/<case-id>.spec.ts
k6/               k6 scripts: one file per case, k6/group-NN/<case-id>.js
src/              shared code: config, API client, page objects, fixtures, registry, reporting, unit tests
scripts/          runners: group runner, k6 runner, sync, k6 drafts, video converter
artifacts/        run output and records (traceability matrix, group records, reviewed bug reports)
```

## How it works

- `test_cases/Test-Cases.md` is the single source of truth. Every spec builds its title from it with `tc('<case-id>')`.
- Each case has blockers: a feature (`FEAT-API`, `FEAT-UI`), open queries (`Q-xx`) and test-data decisions (`TD-xx`). They are listed in `test_cases/blockers.json`. A case runs only when all its blockers are `resolved`; otherwise it is **skipped with the reason**. **As of 2026-12-03 no case is blocked**; cases whose `.env` test data is still empty stop with a setup error or skip with the variable name.
- A failed test writes a **draft** bug report with evidence (UI: screenshot, video, trace; API: the exact request and response with the key hidden; k6: the failed thresholds). A person classifies the draft (app bug, test problem, environment, data) before posting to Jira by hand.
- `npm run sync` rebuilds `artifacts/traceability-matrix.md` (status, automation and last result of every case). It never edits `Test-Cases.md`.

## Quick start

```bash
npm install
npx playwright install chromium      # only needed for UI and E2E cases
cp .env.example .env                 # fill in once users, keys and URLs exist
# k6 is a separate program: https://grafana.com/docs/k6/latest/set-up/install-k6/

npm run test:group -- 03             # one group with the right tool, then refreshes the matrix
npm run test:api                     # API cases (no browser)
npm run test:ui                      # UI and E2E cases (Chromium)
npm run test:perf                    # every unblocked k6 script
npm run test:all                     # everything, then drafts and matrix
npm run sync                         # traceability matrix
npm run report                       # open the Playwright HTML report
```

Quality gates: `npm run lint` (includes the JSDoc rule), `npm run format:check`, `npm run typecheck`, `npm test` (framework unit tests).

## Rules worth knowing

1. **Never renumber or reuse a case ID.** New cases take the next free serial and need an entry in `test-case-meta.json`.
2. **Playwright runs serially** (`workers: 1`): UI and E2E tests add and remove the same City Hive panel, and the API cases share one key.
3. **UI and E2E cases need their own retailer.** They add, enable and remove City Hive, which would revoke keys that API cases use.
4. **The API limit is 60 requests per minute per key.** The API cases make about 30 calls with `API_KEY_A`: do not run them twice within a minute. The rate-limit case has its own key (`API_KEY_RATE_LIMIT`).
5. **Secrets only in `.env`** (git-ignored). Reports, traces, `.auth/` and `artifacts/test-results/` are git-ignored because they can contain tokens.
6. **Never weaken an assertion to make a test pass.** A failing correct test is a finding.

## Assumptions in force

- **A-01** One key per partner per location, as the requirements state (`LocationApiPartner`; PC-3689). Q-07 (retailer- vs HQ-level access) stays open for Phase 2 customers only. Case 40 checks isolation between retailers; case 63 checks that each location key returns its own location's prices.
- **A-02** The contract is the data-mapping table plus the sample JSON, with `cost` always present and a number.
- **A-03** No filtering: all products are always returned, including inactive ones and zero or negative stock (Q-05, Q-06). OOS-1 and OOS-2 (end of `Test-Cases.md`) are out of scope.
- **A-04** A percentage tax is a fraction (`0.06`); the flat-tax unit is not specified, so only the type of the amount is checked.
- **A-05** The API host defaults to the QA site; set `API_BASE_URL` if it lives elsewhere.
- **A-06** The merchant in the requirements is the Non-Tech User (confirmed in `requirements/Queries_and_Answers.md`); only the `NON_TECH` alias name is a guess (see `test-management/qa-users.md`).

## What has been verified, and what has not

- **Verified:** typecheck, lint, formatting, 10 unit tests; all 53 Playwright cases skip correctly while blocked; the 27 API specs ran against a mock API (case 63, the 28th API case, was added after this verification) (the 23 healthy cases passed and the 4 deliberately seeded defects were caught, with draft reports showing the request and response); the group runner; the traceability matrix; all 6 k6 scripts ran with a real k6 binary against a mock API (they pass on a healthy server, and script 58 fails on purpose when the server sends no `Content-Length`); the video converter.
- **Not verified:** the Playwright UI and E2E specs against the real UI (it does not exist yet; every UI locator is provisional and marked `TODO(MCP)`), the browser failure capture (screenshot, video, trace) with a real browser, the CI workflow, and any run against the real QA API.
- **k6 note:** the summary helper imports a text formatter from `https://jslib.k6.io`; the run needs internet access to that host.
