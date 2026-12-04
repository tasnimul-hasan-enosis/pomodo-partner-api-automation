# Pomodo Partner API: automation suite

QA automation for the **City Hive integration, Inventory API** of Pomodo Cloud: the partner endpoint `GET /api/v1/partners/inventory`, the two admin screens that manage partners and keys, and the Partner API documentation page (Swagger UI). This repository holds tests only, no application code.

- **86 test cases** in 6 groups, traced to the Jira stories PC-3689, PC-3690 and PC-3691.
- **Playwright** (TypeScript) runs the UI, API and end-to-end cases.
- **k6** runs the performance, load and rate-limit cases.
- One source of truth for the cases ([`test_cases/Test-Cases.md`](test_cases/Test-Cases.md)), one automation file per case, a generated [traceability matrix](artifacts/traceability-matrix.md).

> New here? Read [`test-management/WORKFLOW.md`](test-management/WORKFLOW.md) for the process (roles, the case ID rule, what to do in each situation). When a query is answered, follow [`test-management/query-answers-guide.md`](test-management/query-answers-guide.md).

## Contents

- [Test coverage](#test-coverage)
- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Setup](#setup)
- [Running the suite](#running-the-suite)
- [k6 performance setup and thresholds](#k6-performance-setup-and-thresholds)
- [Reports and records](#reports-and-records)
- [Security hygiene](#security-hygiene)
- [Rules worth knowing](#rules-worth-knowing)
- [Assumptions in force](#assumptions-in-force)
- [Current status](#current-status-2026-12-04)

## Test coverage

| Group | Name                                                 | Layer                         | Cases  | Tool                              | Automation       |
| ----- | ---------------------------------------------------- | ----------------------------- | ------ | --------------------------------- | ---------------- |
| 01    | Tech User Config: API tab (incl. Swagger UI page)    | UI                            | 23     | Playwright (Chromium)             | `tests/group-01` |
| 02    | Company Details: API Info (Non-Tech User, read-only) | UI                            | 6      | Playwright (Chromium)             | `tests/group-02` |
| 03    | Inventory API response contract                      | API                           | 19     | Playwright request (no browser)   | `tests/group-03` |
| 04    | Authentication, access and errors                    | API                           | 16     | Playwright request (no browser)   | `tests/group-04` |
| 05    | End to end: key lifecycle and data freshness         | E2E                           | 15     | Playwright (UI action, API check) | `tests/group-05` |
| 06    | Performance and rate limit                           | PERF                          | 7      | k6                                | `k6/group-06`    |
|       | **Total**                                            | 29 UI, 35 API, 15 E2E, 7 PERF | **86** |                                   |                  |

Requirement sources are in [`requirements/`](requirements/): the requirements document (`.docx`), the Jira breakdowns of PC-3689 (configuration screens) and PC-3690 (GET inventory endpoint), the query answers and the query decisions. Each case names its requirement in `test_cases/test-case-meta.json`.

Case IDs have the form `NN-PAI-SUB-NN` (global serial, area, feature code, counter) and run 01-90. ID 37 is retired (no platform-level partner disable, OOS-4) and IDs are never reused or renumbered.

## Architecture

```text
 test_cases/Test-Cases.md  +  test-case-meta.json  +  blockers.json
                 │  parsed and cross-checked by src/testcases/registry.ts
                 ▼
 ┌──────────────────────────────┐        ┌───────────────────────────────┐
 │ Playwright  (playwright.config.ts)    │ k6  (scripts/run-k6.ts)       │
 │  project "setup"    login, .auth/    │  k6/group-06/<case-id>.js     │
 │  project "api"      groups 03, 04    │  k6/lib/config.js thresholds  │
 │  project "chromium" groups 01,02,05  │  k6/lib/summary.js            │
 └──────────────┬───────────────┘        └───────────────┬───────────────┘
                ▼                                        ▼
   playwright-results.json, HTML report,       artifacts/test-results/k6/<id>.json
   draft bug reports (screenshot, video,       npm run bugs:k6 → draft bug reports
   trace, API request/response)
                └───────────────┬────────────────────────┘
                                ▼
              npm run sync → artifacts/traceability-matrix.md
```

- **Cases drive everything.** Every spec titles its test with `tc('<case-id>')` (`src/testcases/tc.ts`), which fails at collection time if the ID is not in `Test-Cases.md`. Each k6 script starts with `// @tc <case-id>`.
- **Projects are derived, not hard-coded.** `playwright.config.ts` builds each project's `testMatch` from the layer of the cases in each group: `api` (API groups, no browser) and `chromium` (UI and E2E groups, after the `setup` project saves login sessions to `.auth/`).
- **Blocker gating.** `test_cases/blockers.json` lists features (`FEAT-API`, `FEAT-UI`), queries (`Q-xx`) and test-data decisions (`TD-xx`). The auto fixture `enforceBlockers` (`src/fixtures/index.ts`) skips a test, with the reason, while any of its blockers is `open`; `scripts/run-k6.ts` applies the same rule to k6. **Today no case is blocked.**
- **Fixtures** (`src/fixtures/index.ts`): `partnerApi` (typed `PartnerApiClient`, attaches the request and response with the key hidden), `techUi` / `nonTechUi` (page objects on saved sessions), `freshApiTab` / `freshPartner` (clean City Hive panel, removed afterwards), `testData`.
- **Contract.** `src/api/types.ts` and the Ajv schema `src/api/inventory.schema.ts` describe the response.
- **Configuration.** Every environment value (URLs, users, keys, product IDs) is read only in `src/config/env.ts` (Playwright) and `k6/lib/config.js` (k6) from `.env`. Specs contain no such literals.
- **Locators** live only in `src/pages` and `src/components` (observed on QA).

## Repository layout

```text
.
├── .github/workflows/ci.yml   CI: quality gates, Playwright, nightly k6, matrix PR
├── test_cases/                the cases (Test-Cases.md), their metadata (test-case-meta.json), blockers.json
├── requirements/              requirements document, Jira breakdowns (PC-3689, PC-3690), query answers and decisions
├── test-management/           workflow, roles, templates, bug evidence guide, QA users, coverage checklist
├── src/                       shared infrastructure (used by more than one group)
│   ├── api/                   PartnerApiClient, admin server actions, response types and JSON schema
│   ├── components/            UI components (partner panel, dialogs, API Info fieldset, toast, table)
│   ├── config/env.ts          the only reader of .env for Playwright
│   ├── fixtures/              Playwright fixtures (test, expect) and blocker gating
│   ├── pages/                 page objects (login, Tech User Config, Company Details, products, Swagger UI, ...)
│   ├── reporting/             draft bug report reporter and Markdown builder
│   ├── testcases/             registry (parses Test-Cases.md) and tc() title helper
│   ├── testdata/              test data provider
│   └── unit_test/             framework unit tests (node:test)
├── tests/
│   ├── setup/auth.setup.ts    login once, save sessions to .auth/
│   └── group-01 … group-05/   one spec per case: <case-id>.spec.ts (group helpers in group-NN/helpers/)
├── k6/
│   ├── lib/config.js          endpoint, k6 options, thresholds, key helpers
│   ├── lib/summary.js         handleSummary → artifacts/test-results/k6/<case-id>.json
│   └── group-06/              one script per case: <case-id>.js
├── scripts/                   key provisioning, group/all/k6 runners, sync, k6 bug drafts, video converter
├── artifacts/                 reviewed records (matrix, execution log, bug reports, observations); run output is git-ignored
├── .env.example               template for .env (no secrets)
├── playwright.config.ts, tsconfig.json, eslint.config.mjs, .prettierrc.json
└── CLAUDE.md                  guidance for AI-assisted work in this repository
```

## Setup

Prerequisites: Node.js 22, npm, access to the QA site, and the QA users of [`test-management/qa-users.md`](test-management/qa-users.md). On Windows run npm scripts that take `--` arguments from Git Bash: PowerShell's `npm.ps1` drops the `--` separator.

1. **Install dependencies and the browser**

   ```bash
   npm install
   npx playwright install chromium      # or: npm run pw:install
   ```

2. **Install k6** (a separate binary, needed for group 06 only): see <https://grafana.com/docs/k6/latest/set-up/install-k6/> (for example `choco install k6`, `brew install k6` or `winget install k6`). Check with `k6 version`. The k6 summary helper imports a formatter from `https://jslib.k6.io`, so k6 runs need internet access to that host.

3. **Create `.env`**

   ```bash
   cp .env.example .env
   ```

   Fill in the QA users and the shared password, and the product IDs of the prerequisite test data (PRE-2 in `Test-Cases.md`). The URLs and paths in `.env.example` already point to QA. A case whose `.env` data is missing stops with a setup error that names the variable.

4. **Provision the API keys** (PRE-1). `scripts/provision-test-keys.ts` signs in as the QA Tech Users, creates the partners and keys in the UI and writes the keys into `.env` without printing them. Every step removes its own partners first, so it can be re-run at any time.

   ```bash
   npx tsx scripts/provision-test-keys.ts city-hive extras retailer-b locations
   ```

   | Step            | Creates                                                                                   | `.env` variables                                                                          |
   | --------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
   | `city-hive`     | City Hive on retailer A                                                                   | `API_KEY_A`, `API_KEY_REVOKED`, `API_KEY_5000`                                            |
   | `extras`        | dedicated QA partners on retailer A (disabled, no Inventory, rate limit, 5 load partners) | `API_KEY_PARTNER_DISABLED`, `API_KEY_ENDPOINT_DISABLED`, `API_KEY_RATE_LIMIT`, `API_KEYS` |
   | `retailer-b`    | City Hive on retailer B                                                                   | `API_KEY_B`                                                                               |
   | `locations`     | City Hive on both locations of the multi-location retailer (case 63)                      | `API_KEY_LOCATION_A`, `API_KEY_LOCATION_B`                                                |
   | `remove-extras` | removes the dedicated QA partners (needed before 65-PAI-TAB-09)                           | —                                                                                         |

   Run it before a full run and again after it: UI cases that remove City Hive revoke retailer A's keys.

5. **Check the framework** (no QA calls): `npm run typecheck && npm run lint && npm run format:check && npm test`.

### Environment variables (`.env`)

Values are secrets or QA test data: never print them, paste them into reports or commit `.env`.

| Group                    | Variables                                                                                                                                                                                                                                           | Used by                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Application              | `BASE_URL`, `API_BASE_URL`, `LOGIN_PATH`, `TECH_CONFIG_PATH`, `COMPANY_DETAILS_PATH`                                                                                                                                                                | all                                           |
| QA users                 | `TECH_SUPPORT_USER` (retailer A), `NON_TECH_USER`, `TECH_SUPPORT_B_USER` (retailer B), `TECH_SUPPORT_MASTER_USER`, `TECH_SUPPORT_LOCATION_A_USER`, `TECH_SUPPORT_LOCATION_B_USER` (multi-location retailer, case 63), `QA_LOGIN_PASSWORD` (shared)  | login setup, `scripts/provision-test-keys.ts` |
| Partner                  | `PARTNER_NAME` (City Hive), `INVENTORY_CACHE_TTL_SECONDS` (Q-09)                                                                                                                                                                                    | UI, E2E                                       |
| API keys (PRE-1)         | `API_KEY_A`, `API_KEY_B`, `API_KEY_LOCATION_A`, `API_KEY_LOCATION_B`, `API_KEY_REVOKED`, `API_KEY_PARTNER_DISABLED`, `API_KEY_ENDPOINT_DISABLED`, `API_KEY_RATE_LIMIT`                                                                              | API cases, 74                                 |
| Product IDs (PRE-2)      | `NO_TAX_PRODUCT_ID`, `FLAT_TAX_PRODUCT_ID`, `INACTIVE_PRODUCT_ID`, `NON_POSITIVE_QTY_PRODUCT_ID` with its portal quantity `NON_POSITIVE_QTY`, `SHARED_PRODUCT_ID`, `COMMITTED_PRODUCT_ID`, `RETAILER_B_ONLY_PRODUCT_ID`, `EXPECTED_PRICE_LEVEL_IDS` | API and E2E cases                             |
| Multi-location (case 63) | `LOCATION_SHARED_PRODUCT_ID`, `LOCATION_PRICE_LEVEL_ID`, `LOCATION_A_PRICE`, `LOCATION_B_PRICE`                                                                                                                                                     | 63                                            |
| k6                       | `API_KEY_5000` (57, 58), `API_KEYS` (comma-separated, one per simulated store; 60, 61; its first key is the second key of the location in 90); optional `STORES`, `SPREAD_SECONDS`                                                                  | k6                                            |

## Running the suite

### Commands

```bash
npm run test:api                     # Playwright "api" project: groups 03, 04 (no browser)
npm run test:ui                      # Playwright "chromium" project: groups 01, 02, 05 (runs the login setup first)
npm run test:e2e                     # all Playwright projects
npm run test:perf                    # every unblocked k6 script (group 06); add -- --group=06 to filter
npm run test:group -- 03             # one group (01-06) with the right tool, then k6 drafts and matrix sync
npm run test:all                     # everything, then k6 drafts and matrix sync
npx playwright test tests/group-03/16-PAI-RSP-01.spec.ts   # one case
npm run bugs:k6                      # draft bug reports from failed k6 thresholds
npm run sync                         # regenerate artifacts/traceability-matrix.md
npm run report                       # open the Playwright HTML report
```

Quality gates: `npm run lint` (ESLint with the enforced JSDoc rules), `npm run format:check` (Prettier), `npm run typecheck`, `npm test` (framework unit tests; run them after changing `src/` or `scripts/`).

### Rate-limit pacing

- The API allows **60 requests per minute per key**. The API cases make about 50 calls with `API_KEY_A`: never run them twice within a minute, and keep at least a minute between phases that use `API_KEY_A`.
- The rate-limit cases **59-PAI-PRF-03** and **90-PAI-PRF-07** burst past the limit on purpose. Run them **last**, and at least a minute apart (both use `API_KEY_RATE_LIMIT`).
- Leave **at least 60 seconds between heavy k6 runs** (60 and 61 at 50/100 stores) so one run's load does not distort the next.
- Playwright runs with `workers: 1` on purpose (shared City Hive panel, shared key).

### Full regression run (phases)

Retailer A is also the UI retailer: UI/E2E cases that remove City Hive revoke `API_KEY_A`, and 65-PAI-TAB-09 needs a location with no partner (it is skipped as "precondition not met" otherwise). A full run therefore goes in phases. Optional: set `PW_BLOB=<phase>` (plus `PWTEST_BLOB_DO_NOT_REMOVE=1`) on each Playwright phase and merge the blobs into one report afterwards.

```bash
# R0: fresh keys
npx tsx scripts/provision-test-keys.ts city-hive extras retailer-b locations

# R1: API cases (groups 03, 04; 35 cases)
npx playwright test --project=api

# R2: UI cases that keep City Hive, the product E2E cases and the cases that need the dedicated partners (25 cases)
npx playwright test --project=chromium 01-PAI-TAB-01 12-PAI 13-PAI 14-PAI 15-PAI 66-PAI 67-PAI 68-PAI 69-PAI 70-PAI \
  71-PAI 72-PAI 73-PAI 74-PAI 75-PAI 76-PAI 77-PAI 53-PAI 54-PAI 55-PAI 56-PAI 85-PAI 86-PAI 88-PAI 89-PAI

# R3: remove the dedicated partners, then the cases that add/remove City Hive (19 cases, 65 may skip)
npx tsx scripts/provision-test-keys.ts remove-extras
npx playwright test --project=chromium 02-PAI 03-PAI 04-PAI 05-PAI 06-PAI 07-PAI 08-PAI 09-PAI 10-PAI 11-PAI \
  64-PAI 65-PAI 46-PAI 47-PAI 48-PAI 49-PAI 50-PAI 51-PAI 52-PAI

# R4: restore the keys, then k6 (group 06; 7 cases). `npm run test:perf` runs the scripts in name order
# (57, 58, 59, 60, 61, 62, 90). To follow the pacing rules strictly, run them one by one with a 60 s pause:
# 57, 58, 62, 60, 61, then 59, then 90 last.
npx tsx scripts/provision-test-keys.ts city-hive extras retailer-b locations
npm run test:perf

# Afterwards: leave clean keys behind, draft k6 bugs, refresh the matrix
npx tsx scripts/provision-test-keys.ts city-hive extras retailer-b locations
npm run bugs:k6 && npm run sync
```

`npm run sync` reads the latest `artifacts/test-results/playwright-results.json`, so run it after each Playwright phase (a case not in the latest report keeps its previous result). If login setup fails while the sessions in `.auth/` are still valid, `--no-deps` skips the setup project.

## k6 performance setup and thresholds

| Case          | What it measures                                               | Key                                                    | Threshold                                 |
| ------------- | -------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------- |
| 57-PAI-PRF-01 | full catalog of a ~5,000-product store                         | `API_KEY_5000`                                         | max response time under 5 s (`TARGET_MS`) |
| 58-PAI-PRF-02 | compressed (gzip) 5,000-product payload stays under 1 MB       | `API_KEY_5000`                                         | payload size and case checks              |
| 59-PAI-PRF-03 | more than 60 requests per minute return 429                    | `API_KEY_RATE_LIMIT`                                   | 200/429 split and case checks             |
| 60-PAI-PRF-04 | 50 stores calling at once                                      | `API_KEYS`                                             | `loadThresholds()` (below)                |
| 61-PAI-PRF-05 | scaling run at 10, 50 and 100 stores (`STORES`, default 100)   | `API_KEYS`                                             | `loadThresholds()` (below)                |
| 62-PAI-PRF-06 | smoke: quick answer under minimal load                         | `API_KEY_A`                                            | p95 under 5 s (`TARGET_MS`)               |
| 90-PAI-PRF-07 | limit counted per key; the limited key recovers after a minute | `API_KEY_RATE_LIMIT` + a peer key of the same location | case checks                               |

Thresholds live in [`k6/lib/config.js`](k6/lib/config.js) and are applied to the metrics tagged with the case ID (`tc`).

| Purpose                                        | Constant / function | Values                                                                 |
| ---------------------------------------------- | ------------------- | ---------------------------------------------------------------------- |
| Industry-standard reference targets (Q-14)     | `Q14_TARGET_MS`     | `p(95) < 2000 ms`, `p(99) < 5000 ms`, **reference only, not enforced** |
| Accepted QA latency baseline for 50/100 stores | `LOAD_BASELINE_MS`  | `http_req_duration` `p(95) < 15000 ms`, `p(99) < 20000 ms`             |
| Reliability (Q-14, enforced)                   | `loadThresholds()`  | `http_req_failed` `rate < 0.01`, `checks` `rate > 0.99`                |
| Single-store requirement target                | `TARGET_MS`         | 5000 ms (57: max, 62: p95)                                             |

The latency baseline replaced the Q-14 targets as thresholds on 2026-12-04, when BUG-007 was closed as **Ignored / Accepted Baseline (No Client Threshold Defined)**. It was set from the BUG-007 re-test (100 stores: p95 10.8-14.0 s, p99 16.9 s) and acts as a regression guard: a slower run is worse than the accepted Phase 1 state and must be reported, not absorbed by moving the threshold again. A failed threshold fails the script; `npm run bugs:k6` turns it into a draft bug report. `QA_OPTIONS` skips TLS verification (the QA certificate is expired / mismatched; remove once reissued) and adds `p(99)` to the summaries.

## Reports and records

| File                                                                    | What it holds                                                                                                  | Maintained by                     |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| [`artifacts/traceability-matrix.md`](artifacts/traceability-matrix.md)  | status, automation and last result of every case; hand-kept Master Test Case Execution Matrix below the marker | `npm run sync` (+ manual section) |
| [`artifacts/execution-log.md`](artifacts/execution-log.md)              | every run: phases, times, results, environment notes                                                           | QA                                |
| [`artifacts/bug-reports/INDEX.md`](artifacts/bug-reports/INDEX.md)      | reviewed bug reports with severity, status and links (media stays local)                                       | QA                                |
| [`artifacts/observations.md`](artifacts/observations.md)                | non-bug observations (OB-x)                                                                                    | QA                                |
| `artifacts/test-results/`, `artifacts/playwright-report/` (git-ignored) | raw run output: JSON results, traces, videos, k6 summaries, **draft** bug reports                              | generated                         |

A failed test writes a **draft** bug report with evidence (UI: screenshot, video, trace; API: the exact request and response with the key hidden; k6: the failed thresholds). Drafts are not bugs: a person classifies each one (application bug, test problem, environment, data) before posting to Jira by hand. An expected failure of a deferred defect writes no draft.

## Security hygiene

- Secrets live only in `.env` (git-ignored; `.env.example` holds no secrets). Only `src/config/env.ts` and `k6/lib/config.js` read them.
- Never print `.env` values or keys in logs, reports, commits or chats. `provision-test-keys.ts` writes keys without echoing them.
- API evidence hides the `X-Api-Key` header and `Set-Cookie` values.
- `.auth/` (saved sessions), `artifacts/test-results/`, `artifacts/playwright-report/` and bug-report media are git-ignored: traces, blob reports and videos can contain session cookies, anti-forgery tokens or the login user. Delete local traces and blob zips that hold credentials after use; do not attach traces to Jira.
- Before a commit, search tracked and untracked files for `.env` values, raw key patterns and session cookies.
- CI takes secrets from GitHub Actions `secrets` and non-secret test data from `vars`.

## Rules worth knowing

1. **Never renumber or reuse a case ID.** A new case takes the next free serial and needs an entry in `test-case-meta.json` (and an update of the counts in `src/unit_test/registry.test.ts`).
2. **One flat test per case**, `// Step N: ...` comments in case order; setup that is not a case step is marked `SETUP (not a case step)`.
3. **UI and E2E cases need their own retailer.** They add, enable and remove City Hive, which revokes keys that API cases use.
4. **Never weaken an assertion to make a test pass.** A failing correct test is a finding.
5. **Deferred known defects** (a development-team disposition recorded in the bug report) keep their assertion: the spec calls `test.fail(<defect still reproduces>, 'BUG-0xx deferred ...')` right before it, so only that defect is an expected failure and every other check still fails the run. Current uses: 76 (BUG-013), 87 (BUG-015).
6. **Tooling never edits `Test-Cases.md`.** People edit the cases; `npm run sync` only regenerates the matrix.

## Assumptions in force

- **A-01** One key per partner per location, as the requirements state (`LocationApiPartner`; PC-3689). Q-07 (retailer- vs HQ-level access) stays open for Phase 2 customers only. Case 40 checks isolation between retailers; case 63 checks that each location key returns its own location's prices.
- **A-02** The contract is the data-mapping table plus the sample JSON, with `cost` always present and a number.
- **A-03** No filtering: all products are always returned, including inactive ones and zero or negative stock (Q-05, Q-06). OOS-1 and OOS-2 (end of `Test-Cases.md`) are out of scope.
- **A-04** A percentage tax is a fraction (`0.06`); the flat-tax unit is not specified, so only the type of the amount is checked.
- **A-05** The API host defaults to the QA site; set `API_BASE_URL` if it lives elsewhere.
- **A-06** The merchant in the requirements is the Non-Tech User (confirmed in `requirements/Queries_and_Answers.md`); only the `NON_TECH` alias name is a guess (see `test-management/qa-users.md`).

## Current status (2026-12-04)

- **Static checks:** typecheck, lint (with JSDoc), Prettier and 14 framework unit tests pass.
- **Last full run (2026-12-04 15:53-16:13 UTC, keys re-provisioned before, between and after):** **84 passed, 1 failed, 1 skipped, 0 blocked.**
  - Passed includes two expected failures of deferred defects, kept with their assertions unchanged and marked with `test.fail()` only while the defect reproduces: 76 (BUG-013, CSRF, Ignored / Deferred (Application-Wide Issue)) and 87 (BUG-015, TLS 1.0/1.1 accepted on QA, Ignored / Deferred to Server Config; verify TLS 1.2+ only on Production).
  - **Failed: 61-PAI-PRF-05** at 100 stores crossed the accepted QA latency baseline in two runs (p95 21.4-21.5 s, p99 21.5-21.7 s; 0% failed requests). All k6 latencies were 2-3 times the previous run of 14:42 UTC (when 61 passed at p95 14.17 s), so QA load is the likely cause. Reported as a regression against the baseline (draft bug report pending triage); the threshold is unchanged.
  - Skipped: 65, precondition not met (needs a location with no partner; expected, not a defect).
- **Bugs:** BUG-005, BUG-006, BUG-008 to BUG-012 and BUG-014 Verified / Closed; BUG-007 Ignored / Accepted Baseline; BUG-013 and BUG-015 Ignored / Deferred. See [bug-reports/INDEX.md](artifacts/bug-reports/INDEX.md).
- Case by case: [traceability matrix](artifacts/traceability-matrix.md#master-test-case-execution-matrix); runs: [execution log](artifacts/execution-log.md); non-bug observations: [observations](artifacts/observations.md).
