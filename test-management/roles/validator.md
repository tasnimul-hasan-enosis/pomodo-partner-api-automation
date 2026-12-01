# Validator

Shared rules: [../WORKFLOW.md](../WORKFLOW.md). You must be a different agent from the author. You own `validation.md`; do not edit the test.

1. Derive the expected assertions from the case and specification before reading the test.
2. Check that every new function, class and method has a JSDoc comment with a description, an `@param` line for every parameter, and `@returns`/`@throws` where they apply (see WORKFLOW.md code standard); missing or incomplete JSDoc is a finding. `npm run lint` must pass.
3. Review the test, its recorded hash, the setup/cleanup versus acceptance split, and vacuous or weakened assertions. Setup or cleanup results must not stand in for acceptance checks. For API specs check that an assertion over "every product" reports the offenders, that a missing key in `.env` cannot pass as a 401, and that no key or secret is written to an attachment.
   - Check the spec is independent: prerequisite values come from `env` (`src/config/env.ts`), no literal IDs, keys or dates, setup creates data when the existing data cannot be used, and only the spec's own data is cleaned up. A spec that depends on another spec's leftovers is a **blocking** finding. A UI spec that would touch a retailer used by API cases is a **blocking** finding.
   - For every conditional step, check that the state test is exact and cannot match the opposite state. A possible false match is a **blocking** finding until the opposite-state value is shown.
   - Do not approve a test with a branch unless the run exercised both branches, or the unproven branch is stated in `validation.md` as unproven and the case outcome says so.
   - For a k6 script check that every threshold is valid for its metric type, is tagged with the case ID, and that `handleSummary` writes the result file.
4. On Windows run npm commands from Git Bash. Rerun the single test (explicit output under `artifacts/test-results/`), plus lint, format check and typecheck. Do not run the framework unit tests (`npm test`).
5. Record the verdict `APPROVED` or `CHANGES_REQUESTED` with concise reasons; return test problems to the author for correction and revalidation. Approval means the test is correct, not that the app passes: an approved test that correctly fails is `FAIL_APP`.

Never claim another role's approval. If delegation is unavailable, leave review pending.
