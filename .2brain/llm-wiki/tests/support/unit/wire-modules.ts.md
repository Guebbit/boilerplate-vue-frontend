---
source: tests/support/unit/wire-modules.ts
source_sha256: 4a9eed041b759a56e7b87856c8c0cb810e3edc9d3896113314771c006f953b0d
context_sha256: 869bd5725b524a7838137c6a8383324b374f33527b1d27bcdf01ac8b9ba7cade
generated_at: 2026-12-14T12:06:46.476134+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/wire-modules.ts

## Purpose
Test helper that wires the enabled modules into the core runtime the same way `src/main.ts` does at boot. `infrastructure` is the bottom tier and cannot import `@/modules`, so the composition root hands down locale dictionaries, response-schema rows, and similar registrations. A spec that exercises those subsystems without this wiring would silently pass: translation keys render as their own names and unmapped responses go unvalidated.

## Key elements
- `wireModulesIntoCore(): void` is the only export. It is synchronous on purpose, so the roughly 90 to 174 call sites (the file's comments give both figures) don't have to become async. It registers the following from `enabledModules`:
  - locale contributors (`registerLocaleContributors`) and locale overrides (`registerLocaleOverrides`)
  - the session credential, via `wireSessionCredential`
  - audit targets (`registerAuditTargets`), audit flags (`registerAuditFlags`) and event targets (`registerEventTargets`)
  - response schemas, via `loadResponseSchemas`, only when `shouldValidateResponses()` is true
- The `collectModule*` functions from `@/kernel/registry` gather each module's contributions.

## Relationships
- The module specs under `src/modules/account/tests/` (auth login/signup/session, OAuth buttons and callback, idle-session dialog, delete-account panel, and others) are consumers. They call this helper, typically at module scope, so they get real dictionaries and wiring.
- `src/infrastructure/utils/logger.ts` is a graph neighbor. This file has no visible direct interaction with it.
- It depends on `@/modules` (`enabledModules`), `@/kernel/*`, `@/i18n` and `@/infrastructure/http/*`.

## Notes
- Response schemas load lazily and only when `shouldValidateResponses()` is true. Under Vitest's default `MODE: 'test'` it is false, so no schemas load.
- A spec that stubs `VITE_VALIDATE_RESPONSES=true` and asserts on validation timing must `await loadResponseSchemas` itself. The response-schema-map and http-validate-responses unit specs do this.
- Specs that call `vi.resetModules()` can't use this helper. The reset gives them different module instances from the ones imported here, so they re-wire inline against their own fresh imports.
- If the lazy schema load fails, the `.catch` handler throws. Because callers can't await, this surfaces as an unhandled rejection, which fails the Vitest run. The thrown error is `Error('Test setup: the response schemas could not be loaded.')` with the original error as `cause`.
