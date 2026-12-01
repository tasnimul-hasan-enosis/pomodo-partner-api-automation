**Bug Title:** <Clear sentence naming who cannot do what, and when.>

**Steps To Reproduce:**

1. Login as <role> (UI) or "Send <METHOD> <path> with the <which> API key" (API). Name the module/screen, never URL paths or key values.
2. <UI route to the screen: menu item → screen → control>
3. <UI setup for any prerequisite state not guaranteed to exist>
4. <Exact reproducible action>
5. <Exact reproducible action>
6. Observe <screen / response>

**Observed Behavior:**

In simple sentences, describe what the app actually shows or does and why the user cannot finish. Copy visible labels, counts, status codes and response text exactly from the evidence.

**Expected Behavior:**

In simple sentences, describe what the user should be able to do and the result. Explain any technical term through its visible effect. Do not cite spec section numbers, case IDs or run IDs here; keep them in Tracking. Do not assume an unstated eligibility rule.

**Attachment(s):**

Screenshot(s): <artifacts/bug-reports/<group-id>/cases/<case-id>/<bug-id>/<bug-id>-1.png> (for several files, put `Screenshot(s):` alone on its line and list one path per bullet below it)

Video(s): <artifacts/bug-reports/<group-id>/cases/<case-id>/<bug-id>/<bug-id>.mp4>

Evidence (API and performance bugs only, instead of the two lines above): <artifacts/bug-reports/<group-id>/cases/<case-id>/<bug-id>/<bug-id>-request-response.txt>

<!-- Internal tracking (QA only; keep below the reporter-facing format above) -->

Tracking:

- Requirement source:
- Environment and build:
- Severity and rationale:
- Confidence Score: <NN%>. <one-line basis per the analyst role's confidence scale>
- Steps walk-through: <walked verbatim by role on date | Steps not walked: reason>
- Draft report: <path under artifacts/test-results/draft-bug-reports/>
