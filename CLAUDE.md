# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

QA automation suite (not application code) for the Pomodo Partner API, City Hive inventory integration: `GET /api/v1/partners/inventory` plus two admin screens. Playwright covers UI, API and E2E cases; k6 covers performance. Most cases are currently **skipped by design**: the API (`FEAT-API`) and admin UI (`FEAT-UI`) are not deployed yet.

## Commands

On Windows, run npm scripts that take `--` args from Git Bash (the Bash tool), not PowerShell: PowerShell's `npm.ps1` drops the `--` separator.

```bash
npm run lint            # ESLint + enforced JSDoc rules
npm run format:check    # Prettier (singleQuote, printWidth 140)
npm run typecheck       # tsc --noEmit
npm test                # framework unit tests (node:test via tsx) in src/unit_test/

npx tsx --test src/unit_test/registry.test.ts                 # one unit test file
npx playwright test tests/group-03/16-PAI-RSP-01.spec.ts      # one case
npm run test:group -- 03     # one group with the right tool(s), then k6 drafts + matrix sync
npm run test:api             # Playwright "api" project (no browser)
npm run test:ui              # Playwright "chromium" project (UI + E2E, runs auth setup first)
npm run test:e2e             # all Playwright projects
npm run test:perf [-- --group=06]   # unblocked k6 scripts (needs the k6 binary)
npm run test:all             # everything, then drafts and matrix
npm run bugs:k6              # draft bug reports from failed k6 thresholds
npm run sync                 # regenerate artifacts/traceability-matrix.md
```

Run `npm test` only after changing code in `src/` or `scripts/`. It is not part of case work. Never run the API cases twice within a minute (60 req/min per key; about 30 calls use `API_KEY_A`).

## Architecture

**Test cases drive everything.** `test_cases/Test-Cases.md` is the single source of truth (`## Group NN - ...` sections, `### NN-AREA-SUB-NN - Title` cases, each with a Field/Value table followed by a Steps table). `test_cases/test-case-meta.json` adds machine metadata (layer `UI|API|E2E|PERF`, priority, `blockedBy`). `src/testcases/registry.ts` parses and merges the two, and throws on duplicates, missing meta entries or orphan meta entries. Tooling never edits `Test-Cases.md`.

- **Spec ↔ case binding:** every spec titles its test with `tc('<id>')` (`src/testcases/tc.ts`), which throws at collection time if the ID isn't in `Test-Cases.md`. One file per case: `tests/group-NN/<id>.spec.ts` or `k6/group-NN/<id>.js` (first line `// @tc <id>`).
- **Playwright projects are derived, not hard-coded:** `playwright.config.ts` builds each project's `testMatch` from the layers of the cases in each group. `api` = API groups; `chromium` = UI/E2E groups, which depend on the `setup` project (`tests/setup/auth.setup.ts` saves sessions to `.auth/`). `workers: 1` on purpose: UI tests share one City Hive panel and the API tests share a rate-limited key.
- **Blocker gating:** `test_cases/blockers.json` holds features (`FEAT-API`, `FEAT-UI`), queries (`Q-xx`) and test-data decisions (`TD-01`), plus `layerFeature` (layer → feature blockers). The auto fixture `enforceBlockers` in `src/fixtures/index.ts` skips a test while any of its blockers is `open`. `scripts/run-k6.ts` applies the same check to k6 scripts. To enable cases, flip the status to `resolved` and follow `test-management/query-answers-guide.md`.
- **Fixtures** (`src/fixtures/index.ts`): `partnerApi` (typed `PartnerApiClient`; attaches the request and response, key hidden, on failure), `techUi`/`nonTechUi` (page objects on saved sessions), `freshApiTab`/`freshPartner` (clean City Hive panel, cleaned up afterwards), `testData` (placeholder until TD-01). Specs import `test`/`expect` from `src/fixtures`, not from `@playwright/test`.
- **Config:** every environment value (URLs, users, API keys, prerequisite product IDs) is read only in `src/config/env.ts` from `.env`. Specs never use literals for these.
- **Reporting pipeline:** the custom reporter `src/reporting/bugReportReporter.ts` writes one **draft** Markdown bug report per failed test to `artifacts/test-results/draft-bug-reports/`. k6 `handleSummary` → `summaryFor()` (`k6/lib/summary.js`, which fetches from jslib.k6.io) writes `artifacts/test-results/k6/<id>.json`, and `scripts/bug-reports-from-k6.ts` and `scripts/sync-test-cases.ts` consume it. Drafts are not bugs; a person triages them.
- **Contract:** `src/api/types.ts` + `src/api/inventory.schema.ts` (Ajv, `schemaErrors(body, schema)`). Change `inventoryPath`, schema and types together.

## Rules specific to this repo

- **Never renumber or reuse a case ID.** A new case takes the next free serial, needs a `test-case-meta.json` entry, and requires updating the hard-coded case/layer counts in `src/unit_test/registry.test.ts`.
- **Spec style:** one flat test per case, `// Step N: ...` comments in case order, plain Playwright calls, no loops or abstractions. Setup that isn't a case step is commented `SETUP (not a case step)`. For checks over every product, assert that the list of offenders is empty (`expect(products.filter(...).map(p => p.id)).toEqual([])`). Use `apiKey: null` to send no key on purpose; an empty-string key throws as a setup error.
- **Never weaken an assertion to make a test pass.** A failing correct test is a finding.
- **Locators live only in `src/pages` and `src/components`.** All current UI locators are provisional and marked `TODO(MCP)`; replace them with observed ones (Playwright MCP is configured in `.mcp.json`).
- **JSDoc is lint-enforced** for every function, class and method in `src/`, `scripts/`, `tests/**/helpers/` and `k6/`: description, `@param name - ...` for every parameter, `@returns`, and `@throws` where relevant. k6 JS also needs `{type}` annotations. Specs need no JSDoc.
- Group-specific helpers go in `tests/group-NN/helpers/`. `src/` is only for infrastructure shared across groups.
- UI/E2E cases need a dedicated retailer, since adding or removing City Hive revokes keys used by API cases.

## QA workflow

For group-by-group case execution (Coordinator / Explorer / Analyst / Author / Validator roles, run records under `artifacts/groups/`), read `test-management/WORKFLOW.md` and only the role file you are acting as in `test-management/roles/`. Query answers are recorded in `requirements/City Hive Inventory API Query Decisions.md` and applied via `test-management/query-answers-guide.md`.
