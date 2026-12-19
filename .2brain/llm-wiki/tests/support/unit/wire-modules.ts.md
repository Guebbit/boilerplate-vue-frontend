---
source: tests/support/unit/wire-modules.ts
source_sha256: 4a9eed041b759a56e7b87856c8c0cb810e3edc9d3896113314771c006f953b0d
context_sha256: 2d6d1f038c3966a69d420146dbf3fd6ca67e12abf52ec975aa1c7839c0ce3cfc
generated_at: 2026-12-19T04:37:13.727549+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/wire-modules.ts

## Purpose
Test helper that wires the enabled modules into the core runtime the same way `src/main.ts` does at boot. `infrastructure` is the bottom tier and cannot import `@/modules`, so the composition root passes down locale dictionaries, audit/event targets, the session credential and response-schema rows. A spec that skips this doesn't crash. Translation keys render as their own names and unmapped responses go unvalidated, which is a silent pass this helper exists to prevent.

## Key elements
- `wireModulesIntoCore(): void` is the only export. It collects data from `enabledModules` through the `@/kernel/registry` `collectModule*` functions and registers it:
  - `registerLocaleContributors` gets the module locales.
  - `registerLocaleOverrides` gets the locale overrides.
  - `wireSessionCredential` (from `./fake-session.ts`) gets the module session.
  - `registerAuditTargets`, `registerAuditFlags` and `registerEventTargets` get the audit and event routing data.
  - Response schemas are loaded via `loadResponseSchemas` only when `shouldValidateResponses()` is true. A load failure is rethrown as `Error('Test setup: the response schemas could not be loaded.', { cause })`. The rethrow happens inside the promise's `.catch`, so it surfaces as an unhandled rejection, which fails the Vitest run.

## Relationships
- `tests/support/unit/fake-session.ts` supplies `wireSessionCredential`, which receives the module session data.
- The notes, admin-key and site module specs listed as neighbors call this helper, typically at module scope. The file's comments say about 90 call sites, and a comment inside the function says 174 specs.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file has no direct import of it.

## Notes
- It is intentionally synchronous (`(): void`), so callers don't have to become async. Dictionaries wire synchronously. The lazy response-schema chunk is only requested when `shouldValidateResponses()` is true, and under Vitest's default `MODE: 'test'` it is not.
- Specs that stub `VITE_VALIDATE_RESPONSES=true` and assert on validation timing must await `loadResponseSchemas` themselves before their first request. The response-schema-map and http-validate-responses unit specs do this.
- Don't use it in specs that call `vi.resetModules()`. The reset gives the spec different instances of the core modules than the ones this helper imported. Those specs re-wire inline against their own freshly imported instances, as the http-validate-responses unit spec does.
