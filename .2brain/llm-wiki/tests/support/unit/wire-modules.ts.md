---
source: tests/support/unit/wire-modules.ts
generated_at: 2026-12-15T05:27:45.477137+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/wire-modules.ts

## Purpose
Test helper that wires the enabled modules into the core runtime the same way `src/main.ts` does at boot. `infrastructure` is the bottom tier and cannot import `@/modules`, so the composition root hands it locale dictionaries, audit/event targets, the session credential and response-schema rows. A spec that exercises those subsystems must do the same. If it doesn't, nothing crashes, but translation keys render as their own names and unmapped responses go unvalidated. This helper exists to prevent that silent pass.

## Key elements
- `wireModulesIntoCore(): void` is the only export. It calls the following, each fed by a `collectModule*` function from `@/kernel/registry` over `enabledModules`:
  - `registerLocaleContributors`
  - `registerLocaleOverrides`
  - `wireSessionCredential` (from `tests/support/unit/fake-session.ts`)
  - `registerAuditTargets`
  - `registerAuditFlags`
  - `registerEventTargets`
- If `shouldValidateResponses()` is true, it also calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))`. That call is not awaited. If it rejects, the handler throws `Error('Test setup: the response schemas could not be loaded.', { cause })`. The throw becomes an unhandled rejection, which fails the Vitest run.

## Relationships
- `tests/support/unit/fake-session.ts`: supplies `wireSessionCredential`, which receives the module session collected here.
- `@/infrastructure/http/response-schema-map` and `@/infrastructure/http/validate`: provide `loadResponseSchemas` and `shouldValidateResponses`.
- `@/i18n`, `@/infrastructure/locale-overrides.ts`, `@/kernel/audit-flags` and `@/kernel/record-routes`: provide the register functions that receive the collected data.
- `@/kernel/registry` and `@/modules`: provide the collectors and `enabledModules`.
- The notes, admin-key and site module specs listed as neighbors call this helper at module scope. The file's comments say about 90 specs call it (the inline comment says 174).

## Notes
- It is deliberately synchronous (`(): void`), so existing call sites don't need to become async.
- Under Vitest's default `MODE: 'test'`, `shouldValidateResponses()` is false, so the response-schema chunk is not requested. Specs that stub `VITE_VALIDATE_RESPONSES=true` and assert on validation timing must await `loadResponseSchemas` themselves before their first request. The response-schema-map and http-validate-responses unit specs do this.
- Don't use it in specs that call `vi.resetModules()`. The reset gives the spec different copies of the core modules than this file imported, so those specs must re-wire inline against their own fresh imports. The http-validate-responses unit spec does this.
