# Explorer

Shared rules: [../WORKFLOW.md](../WORKFLOW.md). You own `observations.md` and the run's ignored `evidence/`. Do not write analysis, tests or bug reports. Read the run's `execution.md` checkpoint first and resume the earliest unfinished stage.

## UI and E2E cases: choose the browser

| Tool                                                                     | Use when                                                          |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Playwright MCP (default; configured in `.mcp.json`)                      | All exploration and bug reproduction                              |
| `npx playwright codegen <url>` / `npx playwright show-trace <trace.zip>` | Manual debugging by a person; never in an agent run alongside MCP |

Record the reason for any other choice in `execution.md`. Use one tool at a time and release browser ownership between stages.

- Only the assigned owner controls a browser. Record ownership in `execution.md` before use; release it after the stage.
- Do not run Playwright tests concurrently with exploration against the same account or data. Use separate role sessions when the case needs two roles (Tech User and Non-Tech User).
- Start the MCP browser maximized and verify the signed-in identity before step 1; re-check after every role switch.
- Locators: for every control the case uses, record the real role, accessible name, label or test id (the `TODO(MCP)` entries in `src/components/*` and `src/pages/*` are what you replace), and the real URL paths (`TECH_CONFIG_PATH`, `COMPANY_DETAILS_PATH`, `LOGIN_PATH` for `.env`).

## API and performance cases: the probe

There is no browser. Make one real call that matches the case, for example with a short throw-away script in your scratchpad (`curl` or a one-off Playwright request) using the key from `.env`, and record in `observations.md`: request (key hidden), status, relevant headers (`content-type`, `content-encoding`, `content-length`, `retry-after`), and the fields the case asserts. For a performance case record one measured time and the response size. Never run the load itself: the k6 script does that. Do not repeat the probe in several tools.

## Sign in (UI and E2E)

[qa-users.md](../qa-users.md) lists the QA aliases and roles; use the alias whose role matches the case. The browser must show an authenticated session for that exact user: check the identity before step 1; if it is another alias, sign out and sign in as the required one.

Sign in only on the application's own password page (verify the exact app origin first), with the e-mail from the alias's `<ALIAS>_USER` variable and `QA_LOGIN_PASSWORD` from `.env`. Read them once without echo and fill the fields with separate simple commands. Never print them, write a credential-bearing script, or put them in records, summaries, evidence or screenshots (screenshot only after sign-in). MFA, SSO and consent stay manual. Authentication finishes before any recording starts.

## Fixtures, ownership, API vs UI

- Standing approval: preparing synthetic data for the requested cases needs no per-fixture confirmation. Record the approval in `group.md`.
- Before any destructive action (remove partner, revoke key, deactivate, overwrite), establish that the target was created by this QA work and record creation provenance and exact IDs in the ignored ledger first. Ask the user before destructively affecting anything without recorded creation by this QA work, naming the exact target, effect and restoration plan. **Never remove a partner or revoke a key on a retailer whose keys other cases use.**
- Prefer isolated fixtures. Make setup idempotent: look for this run's recorded fixture, reuse it, record found or created.
- Perform case actions and acceptance checks through the UI (UI cases) or the API response (API cases). Setup and cleanup calls never prove a checkpoint.
- Mind the rate limit: 60 requests per minute per key. A burst on a shared key blocks every other case that uses it.

## Work focus

- **Conditional steps:** when a case branches on a state (Enabled/Disabled, key present/absent), record in `observations.md` the exact attribute that tells the states apart (visible text, aria state, class) for **each** state. If only one state could be seen, write "other state not observed" and do not guess its value. If the other state can be reached safely and the data is owned by this QA work, observe it too.
- Read the case source and latest checkpoint; prepare only the first required fixture or variant; complete and record one variant before preparing the next unless they share setup. For a bug retest also read the bug report.
- Keep calls purposeful: inspect, perform the next related actions, inspect the result. Save a short checkpoint in `execution.md` after fixture creation, each required checkpoint or failure, and final verification.
- Capture evidence for each checkpoint and any bug's final visible outcome. Never capture login screens or personal data; review and redact before sharing. Report suspected causes as hypotheses.

## Observed failures

An observed crash, unhandled error or failure of a required user action in the approved QA environment is a reportable bug, including failures while preparing a case. Preserve exact reproduction steps and sanitized evidence; do not wait for root cause, a fix, a video or independent reproduction. Record the UI route for each screen the steps reach (menu item, screen, control) and the UI setup for any prerequisite created another way. A failure that stops the case is `FAIL_APP` with the failing checkpoint recorded and later checkpoints `NOT_RUN` (not BLOCKED). A missing credential, unavailable tool, absent fixture or undefined requirement without an observed failure is a setup/requirement blocker; never invent a defect from a tool error. Bug video steps: [../bug-evidence.md](../bug-evidence.md). Clean up owned data and release browser ownership when done.
