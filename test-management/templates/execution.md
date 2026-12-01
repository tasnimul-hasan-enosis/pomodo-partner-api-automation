# <case-id> / <run-id>

<!-- Instantiate at artifacts/groups/<group-id>/cases/<case-id>/runs/<run-id>/execution.md; omit this comment from records. -->

- Source/authority: [case](../../case.md); shared setup: <group link>.
- Start/end/timezone; environment/build: <values or unknown; only overrides to group>.
- Track: <full (UI/E2E) | lite (API/PERF)>. Open blockers: <IDs from blockers.json or none>.
- Roles/file ownership: <agent → role and owned files; unassigned stages pending>.
- Test users: <role → alias from test-management/qa-users.md; identity verified before step 1; API cases: key name only>.
- Browser owner/state: <owner or released; sanitized; n/a for API/PERF>.
- Manual: NOT_RUN; automation: NOT_RUN; review: PENDING.
- Stage: <current step>; artifacts: <existing role/test/bug/evidence links; evidence local-only when applicable>.
- Preflight: <existing test path or absent; automation/run/validation links; coverage/provenance discrepancies and reuse/skip/resume decision>.

## Resume

- Completed: <step numbers; details in observations>.
- Blocker/next action: <exact prerequisite or action; affected dependencies if any>.
- Sequencing: <user start point/hold; whether advancing past a blocker is permitted>.
- Cleanup/residual data: <state>.
