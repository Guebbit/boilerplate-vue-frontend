---
source: tests/unit/scripts/audit/capture-scope.spec.ts
source_sha256: 7c25abc122816df174b5fbd5181ee1e5e8e8e2b766d42f1de82e8a629e22dcd3
context_sha256: 83e7876d39192810a33dbaa45eb5f334b9ef496a31391d3ab236e77a10e3d276
generated_at: 2026-12-14T09:13:32.777074+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/capture-scope.spec.ts

## Purpose
Vitest unit tests for `scopeToSpecs`, which turns a typed audit "scope" string into the list of Cypress a11y sweep specs to run. The tests pin down how empty scopes, module names, `shell`, file paths and `--diff` are resolved, and when invalid input is rejected.

## Key elements
- **Fixtures**: `modules = ['cart', 'orders']`; `none` is an `exists` stub that always returns `false`; `onlyCartActions` returns `true` only for the cart module's `actions.cy.ts` e2e spec.
- **Empty scope**: returns the shell spec `tests/e2e/specs/a11y.cy.ts`, then each module's `src/modules/<m>/tests/e2e/a11y.cy.ts`.
- **Module or `shell` scope**: returns only that module's a11y spec, or only the shell spec.
- **Path scope**: a view file path inside a module (the test uses an `orders` module view) resolves to the owning module's a11y spec.
- **`actions.cy.ts`**: added after the module's a11y spec only when `exists` says the file exists. `orders` stays at one spec in that test.
- **`--diff`**: uses `changedFiles` to select the modules touched. Non-module files such as `README.md` are ignored. The result is `{ specs, widened: false }`.
- **Widening**: a diff that touches shared chrome (`src/ui/vuetify/index.ts`) sets `widened: true` and returns all 3 specs.
- **Errors**: `--diff` with no module-owned changes, or an unknown scope like `nope`, throws `RangeError`.

## Relationships
Imports `scopeToSpecs` from `scripts/audit/design-manual/scripts/capture-scope.ts`, the only module under test. The tests inject `modules`, `exists` and `changedFiles`, so no filesystem or git access is needed.

## Notes
- `exists` is dependency-injected, so file-existence checks are stubbed rather than real.
- Return shape is `{ specs, widened }`. The tests assert `widened` explicitly only in the `--diff` cases.
