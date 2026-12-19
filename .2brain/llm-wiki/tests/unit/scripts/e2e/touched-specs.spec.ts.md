---
source: tests/unit/scripts/e2e/touched-specs.spec.ts
source_sha256: e6aa41050c5acd002e78e48045c6d8b8cbbca032b36bda3483ea4ea91e18d076
context_sha256: 60a2fb344be7ea941657459130a76a2b3d1733c2e6c6159fdfd3891979f011e0
generated_at: 2026-12-19T04:45:33.242065+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/touched-specs.spec.ts

## Purpose
Vitest unit tests for `touchedSpecs` from `scripts/e2e/touched-specs.ts`. That function decides which live Cypress e2e specs a pull request's changed files call for. The tests pin down the selection rules: module-scoped, self-changed, run-everything, and run-nothing.

## Key elements
- `SPECS`: fixture list of four spec paths. One is outside any module (`tests/e2e/specs/harness.cy.ts`). Two are in the `notes` module (`a11y.cy.ts`, `note.cy.ts`). One is in the `site` module (`operator.cy.ts`).
- Test "module changed": changing a file under `src/modules/notes/` (the fixture uses a `components/` file there) selects both `notes` specs and none of the others.
- Test "spec itself changed": changing `tests/e2e/specs/harness.cy.ts` selects only that spec, even though it belongs to no module.
- Test "support code changed": changing `tests/support/e2e/commands.ts` selects every spec. The expected result is `[...SPECS].toSorted()`, so the output is sorted.
- Test "unrelated change": changing a docs file (`docs/build/...`) and a file under `src/kernel/` selects nothing (`[]`).

## Relationships
- Imports `touchedSpecs(changedFiles, specs)` from `scripts/e2e/touched-specs.ts` and calls it with a list of changed file paths and a list of all spec paths. It is the only unit under test.

## Notes
- The tests assert exact array equality, so ordering matters. Results are expected sorted.
- The "unrelated change" paths are fixture strings only; the test shows that changes outside a module with specs, outside the spec files, and outside the Cypress support code select nothing.
