---
source: tests/unit/scripts/audit/capture-scope.spec.ts
generated_at: 2026-12-14T12:29:03.432555+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/capture-scope.spec.ts

## Purpose
Vitest unit tests for `scopeToSpecs`, which turns a typed scope string (for the design-manual audit sweep) into a list of Cypress a11y spec files to run. It pins down how scopes map to specs, how `--diff` selects modules, and which inputs are rejected.

## Key elements
- **Fixtures**: `modules = ['cart', 'orders']`; `none` (an `exists` stub that always returns `false`); `onlyCartActions` (returns `true` only for the `cart` module's `tests/e2e/actions.cy.ts`).
- **`scopeToSpecs({ scope, modules, exists, changedFiles? })`**: returns `{ specs, widened }`. Its behavior, as tested:
  - Empty scope returns the shell spec `tests/e2e/specs/a11y.cy.ts` plus each module's `src/modules/<m>/tests/e2e/a11y.cy.ts`.
  - A module name (`cart`) returns only that module's a11y spec. `shell` returns only the shell spec.
  - A file path under a module's directory (the test uses a `.vue` view under `src/modules/orders/`) resolves to the module that owns it.
  - A module's `actions.cy.ts` is added after its a11y spec only when `exists` says it's there. In the test, `orders` still gets just 1 spec.
  - `--diff` uses `changedFiles` and takes the modules they touch. Non-module files such as `README.md` are ignored, and `widened` is `false`.
  - A diff touching shared chrome (`src/ui/vuetify/index.ts`) sets `widened: true` and returns all 3 specs.
  - It throws `RangeError` for a `--diff` that touches no module, and for a scope that names nothing (`'nope'`).

## Relationships
Imports `scopeToSpecs` from `scripts/audit/design-manual/scripts/capture-scope.ts`, the only module under test. The tests inject `modules` and `exists` as parameters, so they don't touch the real filesystem or module list.

## Notes
- File existence is injected through the `exists` callback, which keeps the tests pure.
- Spec order is stable: shell first, then modules in the order given. Within a module, a11y comes before actions.
- The module names and paths in the fixtures (`cart`, `orders`) are illustrative test data, not real modules in the repository.
