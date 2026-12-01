# Test cases

| File                  | Purpose                                                                                                | Edited by |
| --------------------- | ------------------------------------------------------------------------------------------------------ | --------- |
| `Test-Cases.md`       | **The test cases**, in the agreed format. Single source of truth.                                      | People    |
| `test-case-meta.json` | Machine metadata per case: `layer` (UI, API, E2E, PERF), `priority`, `requirement`, `blockedBy`.       | People    |
| `blockers.json`       | Open features, queries and test-data decisions. A case runs only when all its blockers are `resolved`. | People    |

The generated status of every case is in `artifacts/traceability-matrix.md` (`npm run sync`; never edited by hand).

## Format of `Test-Cases.md`

- `## Group NN - Name`, followed by a paragraph with `Source:` and `Group precondition:`.
- `### NN-AREA-SUB-NN - Title`: NN is the **global serial** (never reuse or renumber an ID that is already used by a spec), AREA is `PAI`, SUB the feature code (TAB, KEY, INF, RSP, FLD, TAX, PRC, INV, AUT, ACC, SEC, ERR, LIF, FRS, PRF), last NN the counter inside that feature.
- A `Field | Value` table with exactly `Role`, `Environment`, `Precondition`, then a `# | Steps | Expected result` table (one expected result per step).
- Sections without a `###` heading (Prerequisite Test Data, Out of scope) are not cases and do not affect serials.
- UI labels in **bold**, values and code in `backticks`. Tables are padded (`npm run format` keeps them aligned); line endings are CRLF.

## Where each case is automated

| Layer in `test-case-meta.json` | Automation file                      | Tool                                  |
| ------------------------------ | ------------------------------------ | ------------------------------------- |
| UI, API, E2E                   | `tests/<group-id>/<case-id>.spec.ts` | Playwright (API cases use no browser) |
| PERF                           | `k6/<group-id>/<case-id>.js`         | k6                                    |

`<group-id>` is `group-NN` from the case's `## Group NN` heading.

## Adding a case

1. Append the `###` block to the right group using the **next free serial** (a new case never shifts existing IDs).
2. Add its entry to `test-case-meta.json`.
3. Add the automation file with the exact name above. `npm run sync` lists it under "Ready but not automated" until it exists.

The framework fails fast on duplicate IDs, cases without metadata, metadata without a case, and specs that use an unknown ID. `npm run sync` warns about automation files that belong to no case.
