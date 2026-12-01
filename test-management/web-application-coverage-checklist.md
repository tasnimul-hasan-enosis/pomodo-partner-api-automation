# Web application and API test coverage checklist

Use this checklist when designing or reviewing a module's test cases. Positive, negative and edge cases apply across these areas; they are not separate feature scopes.

| Area             | What to cover                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Positive flows   | Valid inputs, successful actions, complete user journeys                                                     |
| Negative flows   | Invalid inputs, forbidden actions, invalid state transitions                                                 |
| Boundary values  | Empty, minimum, maximum, just below/above limits, zero and negative values (for example quantity 0 or below) |
| Input validation | Required fields, invalid query parameters, formats, wrong HTTP methods and paths                             |
| Contract         | Response shape, field names, types, nullability, ID formats, timestamps, compression                         |
| Data mapping     | Taxes, price levels, cost, quantities, active flag; values equal what the application shows                  |
| Data persistence | Save/reopen/reload, clearing values, relationships, no unintended overwrites                                 |
| Freshness        | Changes in the application appear on the next pull; cache time (Q-09)                                        |
| Business rules   | Calculations (available = on hand - committed), eligibility, statuses and workflow restrictions              |
| Authentication   | API key present, invalid, revoked; key in header only; sign-in, sign-out, session expiry                     |
| Authorization    | Role permissions (Tech User vs Non-Tech User), read-only screens, enabled endpoints, partner on/off          |
| Key lifecycle    | Generate, show, copy, regenerate, revoke, remove; old key stops working                                      |
| Session behavior | Several roles at once, account switching, isolation between retailers                                        |
| Navigation       | Links, deep links, Back/Forward, refresh and unsaved-change warnings                                         |
| Error handling   | 400, 401, 403, 404, 405, 429 and server errors: status, body shape, wording                                  |
| Integrations     | The partner's polling (every 15 minutes), retries, delayed or failed delivery                                |
| Security         | Isolation of data between retailers, no sensitive fields, HTTPS only, secrets never in reports               |
| Performance      | Response time for a large store, payload size, rate limit (60 per minute), load from many stores             |
| Auditability     | Last used, creation date, correct actor/action/time                                                          |
| Data lifecycle   | Create, edit, enable, disable, revoke, remove, restore and historical references                             |

## Excluded from the current testing scope

Excluded by the queries answered so far (Q-05, Q-06), not by a general decision:

| Excluded area                        | Skipped coverage                                                                   |
| ------------------------------------ | ---------------------------------------------------------------------------------- |
| "Products to send" filter            | The "Only checked" mode: all products are always returned (OOS-1 in Test-Cases.md) |
| Online Products tab City Hive column | Not part of this phase (OOS-2)                                                     |

No other area is excluded. Accessibility, browser compatibility other than Chromium, concurrency and localization have not been requested; do not add cases for them unless the user asks, and do not claim them as tested.

## Applying the checklist

Map requirements x roles x states x inputs x environments, then prioritize applicable checks by risk. Apply the exclusions above before identifying gaps or adding cases. Record authoritative expected behavior, required synthetic fixtures and capabilities for applicable checks. Link existing case IDs before adding cases; identify cross-module coverage rather than duplicating it. Mark an area N/A only with a reason. Undefined acceptance rules need clarification (add or update a query in `test_cases/blockers.json`), not invented assertions.

A compact module review can use:

| Area | Existing case IDs | Gap / action / prerequisite |
| ---- | ----------------- | --------------------------- |

Case coverage and execution results are separate: having a case or observing a control does not mean the feature passed. Complete coverage refers only to the agreed in-scope requirements and risks; skipped areas must remain visible as exclusions, not claimed as tested. Follow [WORKFLOW.md](WORKFLOW.md) for execution, evidence, ownership and independent review; this checklist does not authorize application changes or tests on real user data.
