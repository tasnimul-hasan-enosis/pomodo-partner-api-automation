# <case-id> / <run-id> — author <agent>

- Test: <tests/group-NN/<case-id>.spec.ts or k6/group-NN/<case-id>.js>; inputs: <case/analysis links>.
- Existing automation: <reused/extended/new and reason; link preflight decision>.
- Tested implementation: <Git revision if it identifies the exact file contents, otherwise repository-relative path and SHA-256 for each test and case-specific helper; validator confirms reviewed/rerun contents>.
- Coverage: <source step → assertion; compact mapping>.
- Setup/cleanup: <case-specific session/data details or deviations only>.

| Command | Exit / result / evidence |
| ------- | ------------------------ |

- Unexecuted checks: <reason; omit if none>.
- Validator handoff: <known gaps/bug links; omit if none>.
