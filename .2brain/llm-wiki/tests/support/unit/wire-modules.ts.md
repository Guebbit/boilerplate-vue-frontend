---
source: tests/support/unit/wire-modules.ts
source_sha256: da933dc531f8e036ed1e3cc3bc92d34facc91021c414d9bbe3470194f0cbde41
context_sha256: 1dd8c80ef86f4365c8589699614d9c427b1719382962e48f90e5880d49fd572b
generated_at: 2026-12-29T06:20:25.487425+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/wire-modules.ts

## Purpose
Test helper that wires the enabled modules into the core runtime the same way `src/main.ts` does at boot. The `infrastructure` tier can't import `@/modules`, so the composition root normally passes in response-schema rows and translation dictionaries. Specs that exercise those subsystems outside the app must do the same. Otherwise they run against a build with almost no vocabulary and no contract validation, and they pass silently: keys render as their own names and unmapped responses go unvalidated.

## Key elements
- `wireModulesIntoCore(): void` is the only export. It collects each enabled module's contributions from `enabledModules` through the `@/kernel/registry` collectors and registers them:
  - locale dictionaries via `registerLocaleContributors`
  - locale overrides via `registerLocaleOverrides`
  - the session credential via `wireSessionCredential` (from `./fake-session.ts`)
  - audit targets via `registerAuditTargets`
  - audit flags via `registerAuditFlags`
  - event targets via `registerEventTargets`
  - response schemas via `loadResponseSchemas`, only when `shouldValidateResponses()` is true

## Relationships
- The `src/modules/account/tests/*.spec.ts` specs listed as neighbors (auth, login, session, OAuth, delete-account and similar) use this helper so they run with real module dictionaries and wiring. The file's comments say about 174 specs call it at module scope.
- It depends on `@/kernel/registry`, `@/kernel/audit-flags`, `@/kernel/record-routes`, `@/i18n`, `@/infrastructure/locale-overrides.ts`, `@/infrastructure/http/*` and `@/modules` (`enabledModules`).
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file has no visible interaction with it.

## Notes
- **Synchronous by design.** Dictionaries and the other registrations happen synchronously. Response schemas load lazily and only when `shouldValidateResponses()` is true. Under Vitest's default `MODE: 'test'` it is false, so the schema load is normally skipped. The return type stays `void` so callers don't have to become async.
- **Specs that need response validation** (for example with `VITE_VALIDATE_RESPONSES=true` stubbed) must await `loadResponseSchemas` themselves before their first request. The response-schema-map and http-validate-responses unit specs do this.
- **Not usable with `vi.resetModules()`.** The reset gives the spec different copies of the core modules than this helper imported, so those specs must re-wire inline against their own fresh imports. The http-validate-responses unit spec is the example.
- **Schema-load failures.** The `.catch` rethrows, which becomes an unhandled rejection. Vitest fails the run on that, so a suite can't quietly run without validation.
