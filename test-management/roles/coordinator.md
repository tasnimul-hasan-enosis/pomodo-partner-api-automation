# Coordinator

Shared rules: [../WORKFLOW.md](../WORKFLOW.md). Application source is read-only; never print credentials or API keys; no database writes.

## Prepare the group once

Review coverage with the [checklist](../web-application-coverage-checklist.md): link existing case IDs and record only gaps or justified exclusions (checklist coverage is not an execution result).

Create `artifacts/groups/<group-id>/group.md` and `progress.md` from `test-management/templates/`. Read the group's section in `test_cases/Test-Cases.md` (shared setup, exact group/case headings) and `test_cases/blockers.json`. Copy only the selected group's case IDs and titles into the progress table, in source order; link to the source rather than copying cases. Record the specification reference; application code cannot replace expected behavior.

Record shared prerequisites, approved environment, roles, synthetic data needs and dependencies (the **Prerequisite Test Data** section of `Test-Cases.md` is the source). Standing user approval covers preparing synthetic fixtures needed by the requested cases. Missing capabilities or fixtures that cannot be prepared remain blockers; never simulate a pass. Keep real identifiers and fixture mappings in the ignored `fixtures.md`; shared reports use synthetic aliases. Create case and run folders only when starting that case. No approval is needed between routine cases of the requested group.

List the group's open blockers (`test_cases/blockers.json`, plus `npm run sync` output). A case with an open blocker is `BLOCKED`: record the blocker ID once and move on only if the user's sequencing permits.

## Preflight: reconcile existing tests and records

On a new chat or resume, first read the group's `progress.md` and the current case's latest `execution.md`; use their recorded paths, hashes, review decisions and resume stage. Read `group.md`, case history or handoffs only when needed.

When selecting a case not yet reconciled, before changing automation, or before relying on a previous approval to skip a case:

1. Read `group.md`, `progress.md`, applicable case histories and latest checkpoints. Honor the user's start point, holds and sequencing.
2. The automation file has a fixed name: `tests/<group-id>/<case-id>.spec.ts` (UI, API, E2E) or `k6/<group-id>/<case-id>.js` (performance). Read it; a filename match alone is insufficient, so compare its steps and assertions with the case.
3. Reconcile the test with the case, `automation.md`, `validation.md` and run results: checkpoint coverage, role/session, outcomes, independent approval. Compare the test's hash with the recorded reviewed version; if provenance is missing, approval is unverified.
4. Choose the action below; record test path or absence, links, discrepancies and resume stage in `execution.md` (assertion mapping and hash in `automation.md`).

| Reconciled state                                                                               | Action                                                                                                                     |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| All stages documented, independent validation complete, test matches reviewed coverage         | Skip unless a retest is requested or conditions changed. A correctly failing approved regression is complete, not passing. |
| Existing test but missing stages, partial coverage, missing approval or changed implementation | Reuse the test; resume the earliest unfinished stage; no duplicate automation.                                             |
| Completion claimed but test, evidence or validation missing/contradictory                      | Mark unverified and reconcile before advancing.                                                                            |
| No automation and no manual-only justification                                                 | Resume the earliest pending stage; author automation only when that stage is reached.                                      |
| Current case blocked                                                                           | Preserve checkpoint; advance only if the user's sequencing permits.                                                        |

Do not run existing tests merely to inventory them. A test file is reusable implementation, not proof of completion.

## Start a case

Create `case.md` and `runs/<next-run-id>/execution.md` from templates. Record the exact source heading, environment/build (or unknown), role aliases (see [qa-users.md](../qa-users.md); alias only, never the password), prerequisites, role-to-agent assignments, file ownership and browser owner (UI/E2E only). Only one case is active per group. A case whose role has no matching alias is blocked pending a user decision. Respect the dedicated retailers: UI and E2E cases never run on the retailer whose keys API cases use.

## Hand off roles

Give each role agent its role file, case heading, current-run paths, handoff files and ownership. Use a cheaper model for script-heavy explorer/validator work and a stronger model for analysis. Do not stop a running role mid-stage to switch cases; let it reach a checkpoint. Assign and release browser ownership in `execution.md`. API and performance cases use the lite track described in WORKFLOW.md.

## Close the case

Update the case's run-history row and the group's progress row with links (summaries only). Run `npm run sync`. Record unresolved failures honestly. Reuse an existing bug report when the same defect affects other cases and list all affected IDs. Then follow "Outcomes and moving on" in WORKFLOW.md.
