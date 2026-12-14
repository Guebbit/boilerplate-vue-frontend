---
source: tests/support/unit/wire-modules.ts
generated_at: 2026-12-14T08:54:08.884341+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/wire-modules.ts

## Purpose
Test helper that wires the enabled modules into the core runtime the same way `src/main.ts` does at boot. The `infrastructure` tier cannot import `@/modules`, so the composition root hands down locale dictionaries, response-schema rows and similar registrations. Specs that exercise those subsystems must do the same, otherwise translation keys render as their own names and unmapped responses go unvalidated. Neither failure crashes, so the miss is silent.

## Key elements
- `wireModulesIntoCore(): void` is the only export. It calls, in order:
  - `registerLocaleContributors` with `collectModuleLocales(enabledModules)`.
  - `registerLocaleOverrides` with `collectModuleLocaleOverrides(enabledModules)`.
  - `wireSessionCredential` (from `./fake-session.ts`) with `collectModuleSession(enabledModules)`.
  - `registerAuditTargets`, `registerAuditFlags` and `registerEventTargets` with the matching `collectModule*` results.
  - If `shouldValidateResponses()` is true, `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`. If that load fails, the handler throws `Error('Test setup: the response schemas could not be loaded.', { cause })`.

## Relationships
- Delegates session-credential setup to `tests/support/unit/fake-session.ts` (`wireSessionCredential`).
- The notes, admin-key and site module specs listed as neighbors (views, store, schemas-i18n, transitions, footer and operator-identity specs) use it as shared setup.
- `src/infrastructure/utils/logger.ts` is a graph neighbor. This file does not import it directly.
- It also imports from `@/modules` (`enabledModules`), `@/kernel/registry`, `@/kernel/audit-flags`, `@/kernel/record-routes`, `@/i18n`, `@/infrastructure/locale-overrides.ts` and `@/infrastructure/http/*` (`response-schema-map`, `validate`). None of these are listed graph neighbors.

## Notes
- The dictionaries and other registrations wire synchronously. The response-schema chunk loads lazily and only when `shouldValidateResponses()` is true. Under Vitest's default `MODE: 'test'` it is false, so no schemas load.
- The function stays synchronous (`void`) on purpose. It has about 90 call sites (the code also mentions 174 specs calling it at module scope), and none of them should have to become async.
- Specs that stub `VITE_VALIDATE_RESPONSES=true` and assert on validation timing must `await loadResponseSchemas` themselves. The response-schema-map and http-validate-responses unit specs are the examples.
- It cannot be used from specs that call `vi.resetModules()`, because the reset gives the spec a different copy of the core modules than the one this helper imported. Those specs re-wire inline against their own fresh imports. The http-validate-responses spec is the example.
- Rethrowing inside the `.catch` turns a schema-load failure into an unhandled rejection, which fails the Vitest run. Without that, a suite could quietly run with no response validation.
