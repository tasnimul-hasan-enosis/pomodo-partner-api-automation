# Pomodo Partner API: automation suite

Automation for the **City Hive integration, Inventory API** (`GET /api/v1/partners/inventory`) and its two admin screens, plus the Partner API documentation page (Swagger UI). **81 test cases**, automated with **Playwright** (UI, API and end-to-end) and **k6** (performance).

> New here? Read [`test-management/WORKFLOW.md`](test-management/WORKFLOW.md) first. It explains the structure, the ID rule, the roles and what to do in each situation. When a query is answered, follow [`test-management/query-answers-guide.md`](test-management/query-answers-guide.md).

| Layer       | Cases | Tool                              | Where                              |
| ----------- | ----- | --------------------------------- | ---------------------------------- |
| UI          | 29    | Playwright (Chromium)             | `tests/group-01`, `tests/group-02` |
| API         | 34    | Playwright request (no browser)   | `tests/group-03`, `tests/group-04` |
| End to end  | 12    | Playwright (UI action, API check) | `tests/group-05`                   |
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
- Each case has blockers: a feature (`FEAT-API`, `FEAT-UI`), open queries (`Q-xx`) and test-data decisions (`TD-xx`). They are listed in `test_cases/blockers.json`. A case runs only when all its blockers are `resolved`; otherwise it is **skipped with the reason**. **As of 2026-12-04 no case is blocked**; cases whose `.env` test data is empty stop with a setup error or skip with the variable name (today none: every PRE-1/PRE-2 value is set).
- A failed test writes a **draft** bug report with evidence (UI: screenshot, video, trace; API: the exact request and response with the key hidden; k6: the failed thresholds). A person classifies the draft (app bug, test problem, environment, data) before posting to Jira by hand.
- Case IDs run 01-85 (75-85 added on 2026-12-04 from requirement-driven exploratory testing). 37-PAI-ACC-03 was removed on 2026-12-03 (there is no platform-level partner disable); its ID is retired (OOS-4) and never reused.
- `npm run sync` rebuilds `artifacts/traceability-matrix.md` (status, automation and last result of every case). It keeps the hand-maintained **Master Test Case Execution Matrix** below the marker `<!-- manual-section: kept by npm run sync -->`. It never edits `Test-Cases.md`.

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

## Environment variables (`.env`)

Copy `.env.example` to `.env` and fill it in. Values are secrets or QA test data: never print them, paste them into reports, or commit `.env`. Read only by `src/config/env.ts` (Playwright) and `k6/lib/config.js` (k6).

| Group                    | Variables                                                                                                                                                                                                                                          | Used by                                       |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Application              | `BASE_URL`, `API_BASE_URL`, `LOGIN_PATH`, `TECH_CONFIG_PATH`, `COMPANY_DETAILS_PATH`                                                                                                                                                               | all                                           |
| QA users                 | `TECH_SUPPORT_USER` (retailer A), `NON_TECH_USER`, `TECH_SUPPORT_B_USER` (retailer B), `TECH_SUPPORT_MASTER_USER`, `TECH_SUPPORT_LOCATION_A_USER`, `TECH_SUPPORT_LOCATION_B_USER` (multi-location retailer, case 63), `QA_LOGIN_PASSWORD` (shared) | login setup, `scripts/provision-test-keys.ts` |
| Partner                  | `PARTNER_NAME` (City Hive), `INVENTORY_CACHE_TTL_SECONDS` (Q-09)                                                                                                                                                                                   | UI, E2E                                       |
| API keys (PRE-1)         | `API_KEY_A`, `API_KEY_B`, `API_KEY_LOCATION_A`, `API_KEY_LOCATION_B`, `API_KEY_REVOKED`, `API_KEY_PARTNER_DISABLED`, `API_KEY_ENDPOINT_DISABLED`, `API_KEY_RATE_LIMIT`                                                                             | API cases, 74                                 |
| Product IDs (PRE-2)      | `NO_TAX_PRODUCT_ID`, `FLAT_TAX_PRODUCT_ID`, `INACTIVE_PRODUCT_ID`, `NON_POSITIVE_QTY_PRODUCT_ID`, `SHARED_PRODUCT_ID`, `COMMITTED_PRODUCT_ID`, `RETAILER_B_ONLY_PRODUCT_ID`, `EXPECTED_PRICE_LEVEL_IDS`                                            | API and E2E cases                             |
| Multi-location (case 63) | `LOCATION_SHARED_PRODUCT_ID`, `LOCATION_PRICE_LEVEL_ID`, `LOCATION_A_PRICE`, `LOCATION_B_PRICE`                                                                                                                                                    | 63                                            |
| k6                       | `API_KEY_5000` (57, 58), `API_KEYS` (comma-separated, one per simulated store; 60, 61); optional `STORES`, `SPREAD_SECONDS`                                                                                                                        | k6                                            |

`npx tsx scripts/provision-test-keys.ts <steps>` creates the PRE-1 keys in the UI and writes them into `.env` without printing them (steps: `city-hive`, `extras`, `retailer-b`, `locations`, `remove-extras`).

## Phased execution (retailer A is also the UI retailer)

UI/E2E cases that remove City Hive revoke `API_KEY_A`, and 65-PAI-TAB-09 needs a location with no partner (it is skipped as precondition not met otherwise), so a full run goes in phases. Keep at least a minute between phases that call the API with `API_KEY_A` (60 requests per minute per key). Optional: set `PW_BLOB=<phase>` (plus `PWTEST_BLOB_DO_NOT_REMOVE=1`) on each Playwright phase, then merge them into one report.

```bash
# R1: API cases (groups 03, 04)
PW_BLOB=r1 PWTEST_BLOB_DO_NOT_REMOVE=1 npx playwright test --project=api

# R2: UI cases that keep City Hive (they only add and remove their own QA partners), the product E2E cases and 85 (needs the dedicated partners)
PW_BLOB=r2 PWTEST_BLOB_DO_NOT_REMOVE=1 npx playwright test --project=chromium   01-PAI-TAB-01 12-PAI 13-PAI 14-PAI 15-PAI 66-PAI 67-PAI 68-PAI 69-PAI 70-PAI 71-PAI 72-PAI 73-PAI 74-PAI 75-PAI 76-PAI 77-PAI 53-PAI 54-PAI 55-PAI 56-PAI 85-PAI

# R3: k6 (needs the k6 binary); 61 also with STORES=10 and STORES=50
npm run test:perf

# R4: remove the dedicated partners, then the cases that add/remove City Hive
npx tsx scripts/provision-test-keys.ts remove-extras
PW_BLOB=r4 PWTEST_BLOB_DO_NOT_REMOVE=1 npx playwright test --project=chromium   02-PAI 03-PAI 04-PAI 05-PAI 06-PAI 07-PAI 08-PAI 09-PAI 10-PAI 11-PAI 64-PAI 65-PAI 46-PAI 47-PAI 48-PAI 49-PAI 50-PAI 51-PAI 52-PAI

# Afterwards: restore the keys of retailer A, then merge the reports
npx tsx scripts/provision-test-keys.ts city-hive extras retailer-b
npx playwright merge-reports -c playwright.config.ts artifacts/test-results/blob
npm run bugs:k6 && npm run sync
```

If login setup fails but the sessions in `.auth/` are still valid, `--no-deps` skips the setup project.

## k6 thresholds (Q-14)

Every k6 script uses the same thresholds (`k6/lib/config.js`), tagged per case: `http_req_duration` `p(95)<2000` and `p(99)<5000` (ms), `http_req_failed` `rate<0.01` (under 1% failed requests), `checks` `rate>0.99`. A failed threshold fails the script; `npm run bugs:k6` drafts a bug report from it.

## Rules worth knowing

1. **Never renumber or reuse a case ID.** New cases take the next free serial and need an entry in `test-case-meta.json`.
2. **Playwright runs serially** (`workers: 1`): UI and E2E tests add and remove the same City Hive panel, and the API cases share one key.
3. **UI and E2E cases need their own retailer.** They add, enable and remove City Hive, which would revoke keys that API cases use.
4. **The API limit is 60 requests per minute per key.** The API cases make about 50 calls with `API_KEY_A`: do not run them twice within a minute. The rate-limit case has its own key (`API_KEY_RATE_LIMIT`).
5. **Secrets only in `.env`** (git-ignored). Reports, traces, `.auth/` and `artifacts/test-results/` are git-ignored because they can contain tokens.
6. **Never weaken an assertion to make a test pass.** A failing correct test is a finding.

## Assumptions in force

- **A-01** One key per partner per location, as the requirements state (`LocationApiPartner`; PC-3689). Q-07 (retailer- vs HQ-level access) stays open for Phase 2 customers only. Case 40 checks isolation between retailers; case 63 checks that each location key returns its own location's prices.
- **A-02** The contract is the data-mapping table plus the sample JSON, with `cost` always present and a number.
- **A-03** No filtering: all products are always returned, including inactive ones and zero or negative stock (Q-05, Q-06). OOS-1 and OOS-2 (end of `Test-Cases.md`) are out of scope.
- **A-04** A percentage tax is a fraction (`0.06`); the flat-tax unit is not specified, so only the type of the amount is checked.
- **A-05** The API host defaults to the QA site; set `API_BASE_URL` if it lives elsewhere.
- **A-06** The merchant in the requirements is the Non-Tech User (confirmed in `requirements/Queries_and_Answers.md`); only the `NON_TECH` alias name is a guess (see `test-management/qa-users.md`).

## Current status (2026-12-04)

- **Static checks:** typecheck, lint (with JSDoc), formatting and 12 framework unit tests pass.
- **Last results (81 cases: full phased run of 2026-12-04 07:18-07:28 UTC; 55 and 63 at 10:11 UTC; BUG-007 k6 re-test and 65 at 10:38-10:47 UTC):** 73 passed, 7 failed, 1 skipped, 0 blocked. Failed, application, all open bugs posted to Jira: 29 (BUG-006), 60 and 61 (BUG-007), 70 (BUG-008), 72 (BUG-009), 76 (BUG-013, cross-site request forgery on the API tab actions), 84 (BUG-014, 500 error page for a query string with markup). Skipped: 65, precondition not met (a first-time setup check that needs a location with no partner; retailer A has partners, so this is expected, not a defect). BUG-007 re-test: one retailer at 50/100 stores p95 7.35 s / 10.79 s, four retailers at once 7.81 s / 14.04 s with every retailer slowed alike (global server saturation, not per-retailer contention). 55 drives Inventory > Buy Down/Price Changes (`src/pages/BuyDownPage.ts`, `buyDownUi` fixture); 63 runs on the multi-location QA retailer (`provision-test-keys.ts locations`).
- **New on 2026-12-04:** cases 75-85 from requirement-driven exploratory testing (duplicate names, CSRF, Non-Tech server-side access, query parameters, Accept, unique ids, key header variants, malformed keys, unsupported methods, markup in the query string, Last Used after a refused call) and the exploratory UI findings BUG-010 (blank hover on disabled buttons), BUG-011 (lowercase am/pm) and BUG-012 (banner wording).
- Case by case: [artifacts/traceability-matrix.md](artifacts/traceability-matrix.md#master-test-case-execution-matrix); runs: [artifacts/execution-log.md](artifacts/execution-log.md); bugs: [artifacts/bug-reports/INDEX.md](artifacts/bug-reports/INDEX.md).
- UI locators were observed on QA; the documentation page object is `src/pages/SwaggerDocsPage.ts`; the Tech User Config server actions are sent through `src/api/PartnerAdminActions.ts` (cases 76, 77).
- **k6 note:** the summary helper imports a text formatter from `https://jslib.k6.io`; the run needs internet access to that host.
