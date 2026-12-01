# Bug evidence: screenshots, video and API evidence

Used by the explorer (record), analyst (link) and author/validator (regression video). Folder layout and naming: [roles/analyst.md](roles/analyst.md). Never record login screens or personal data (start recording after sign-in); review and redact before sharing. Bug reports are posted to Jira by hand, so every file is attached manually.

## What the automation already records

The Playwright config keeps evidence of every **failed** test without any extra step: a screenshot, a video (`.webm`) and a trace (`.zip`) for UI and E2E cases, and for API cases the trace plus the exact request and response (API key hidden) as text. They are copied into the draft report folder `artifacts/test-results/draft-bug-reports/playwright/<case-id>-<title>/attachments/`. Open a trace with `npx playwright show-trace <trace.zip>`. k6 failures are written to `artifacts/test-results/draft-bug-reports/k6/` by `npm run bugs:k6`, with the measured values.

## Making the bug video small

Convert the `.webm` of the failing run into a small, playable H.264 file, one file per bug:

`npm run video:convert -- <input.webm> artifacts/bug-reports/<group-id>/cases/<case-id>/<bug-id>/<bug-id>.mp4`

Confirm the duration matches and the on-screen text is readable, then delete the `.webm` if it is no longer needed. Playwright MCP cannot record; use the automation run for the video.

## Stages

1. **During exploration (explorer):** take a screenshot of the failing state; for an API bug save the probe request and response (key hidden) as `<bug-id>-request-response.txt` in the bug folder. Do not record video for passing checks or routine navigation.
2. **Bug report created (analyst):** copy the screenshot and any video or request/response file into `artifacts/bug-reports/<group-id>/cases/<case-id>/<bug-id>/` and link them; if no video exists set `Video(s):` to `PENDING`.
3. **After the automation run (author/validator), only when `Video(s):` is still `PENDING`:** when the correct regression fails because of this bug, take the video from the draft report folder (or `artifacts/test-results/`), review and redact it, convert it, save it in the bug's folder, update the report's `Video(s):` line with the link and run ID, and note it in `automation.md`. Do not edit other report fields. Reuse a video for other cases only if it shows the same defect.

If the test passes, is blocked, or fails for a test problem, there is no valid video: leave `Video(s):` as `PENDING` (or `NOT AVAILABLE: <reason>`) and never attach a video from an unrelated run. Media files in `artifacts/bug-reports/` are ignored by Git on purpose.
