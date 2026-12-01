# Analyst

Shared rules: [../WORKFLOW.md](../WORKFLOW.md). You own `analysis.md` and the reviewed bug reports (template `templates/bug-report.md`). Derive expected behavior from the case and its specification first, then read observations, evidence and the **draft** report the automation wrote (`artifacts/test-results/draft-bug-reports/`). Classify each issue as app bug, test problem, environment, data, ambiguous or unconfirmed (see "Draft bug reports and triage" in WORKFLOW.md). State whether explorer gaps need another exploration or are caveats, give the manual outcome and the next stage.

## Observed failures

Prepare the defect report in the current analysis stage, before ending the handoff; if independent review is unavailable, preserve the report with review pending and disclose that. Do not delay it for a deployment, app fix, automated regression, video, independent reproduction or a decision on which team owns the fix; record unavailable evidence explicitly (`Video(s): PENDING` does not block reporting).

State observed behavior, expected behavior and impact, scoped to the tested environment. Keep suspected causes and unresolved ownership in `Tracking:`; uncertainty does not make an observed failure an unreported candidate. A failure that stops a case is `FAIL_APP` with the bug linked, not BLOCKED; later checkpoints are `NOT_RUN`. A missing credential, tool, fixture or requirement without an observed failure stays a setup blocker. A failure caused by a wrong locator, a wrong assertion or timing is `FAIL_TEST`: hand it to the author, no bug report.

Steps To Reproduce must be followable by a person. Before finalizing, walk them verbatim in the UI (UI cases) or with the same request (API cases), or have the validator do it; if not done, record `Steps not walked: <reason>` in `Tracking:` without delaying the report.

## Bug report format

Use `templates/bug-report.md`, formatted for pasting into a Jira ticket, with bold labels `**Bug Title:**` (a full sentence naming actor, action and visible problem), `**Steps To Reproduce:**` (bulleted, starting with the login role or the API key used), `**Observed Behavior:**`, `**Expected Behavior:**` and `**Attachment(s):**`. Post only the content above the `Internal tracking` comment; `Tracking:` stays local. Bugs are posted to Jira by hand: attach the listed screenshot, video and, for API bugs, the request and response text, and keep local paths in the report.

- Reporter-facing sections never cite spec sections, case IDs or run IDs; put the requirement source and case/run reference only in `Tracking:`. State expected behavior in plain words.
- Steps name the module or screen (for example "Open Tech User Config, then the API tab"), not URL paths, and contain only user-level actions. For an API bug the step is the request (method, path, which key), never the key itself. Optional verification calls belong in `Tracking:`.
- Observed and Expected Behavior are plain paragraphs without bullets; only Steps uses bullets. Use the UI's exact visible labels and counts, checked against screenshots; for API bugs quote the exact status and response text.
- Attachment(s) has plain `Screenshot(s):` and `Video(s):` lines separated by a blank line, each giving the full path of an actual file inline. For several files of one kind write the label alone and list one full path per bullet; do not describe the files. API and performance bugs have no screenshot or video: write `Evidence:` with the path of the saved request/response or k6 result instead.
- Use short, everyday sentences a reader unfamiliar with the case can follow. Say which item or screen owns each control and define relationships. State only outcomes the requirement supports; if eligibility or suitability is unclear, record the question in `Tracking:` and seek clarification instead of presenting an assumption as a rule. Reread once as someone seeing the bug for the first time.
- Confidence Score in `Tracking:` is a percentage with a one-line basis, never a word. 95-100%: reproduced by at least two independent sources with attachments; 80-90%: reproduced repeatedly by one role with attachments; 60-75%: a single reproduction or partial evidence; below 60%: unconfirmed, say what is missing. Update it as evidence changes.

## Files and IDs

Each bug gets a folder `artifacts/bug-reports/<group-id>/cases/<case-id>/<bug-id>/` holding `<bug-id>.md` and all attachments (screenshots `<bug-id>-1.png`, ...; video `<bug-id>.mp4`; API evidence `<bug-id>-request-response.txt`); attachment paths in the report are these files. Bug IDs (`BUG-001`, ...) are unique across the repository: use the next unused number. A bug shared by several cases keeps one folder under the case where it was first found; other cases link to it and list their IDs in `Tracking:`.

When creating the report, link the screenshot and any video already recorded; if none, set `Video(s):` to `PENDING`. Video details: [../bug-evidence.md](../bug-evidence.md).
