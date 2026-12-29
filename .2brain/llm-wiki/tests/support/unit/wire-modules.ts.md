---
source: tests/support/unit/wire-modules.ts
source_sha256: da933dc531f8e036ed1e3cc3bc92d34facc91021c414d9bbe3470194f0cbde41
context_sha256: e2479426a1b3a8e312a32cbde3e98ec4e4ab30d2d5fbc2e9fa0dff1362803478
generated_at: 2026-12-29T05:15:54.647024+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/wire-modules.ts

## Purpose
Test helper that wires the enabled modules into the core runtime the same way `src/main.ts` does at boot. `infrastructure` is the bottom tier and cannot import `@/modules`, so the composition root hands down locale dictionaries, audit/event targets and response-schema rows. Specs that exercise those subsystems outside the app must do the same. Otherwise translation keys render as their own names and unmapped responses go unvalidated, with no crash. This helper prevents that silent pass.

## Key elements
- `wireModulesIntoCore(): void` is the only export. It does the following, all synchronously:
  - Registers locale contributors (`registerLocaleContributors`) and locale overrides (`registerLocaleOverrides`).
  - Wires the session credential through `wireSessionCredential` from `./fake-session.ts`.
  - Registers audit targets (`registerAuditTargets`), audit flags (`registerAuditFlags`) and event targets (`registerEventTargets`).
  - Collects each piece from `enabledModules` using the `collectModule*` functions from `@/kernel/registry`.
  - Calls `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))` only when `shouldValidateResponses()` is true. Any load failure is rethrown inside the `.catch` handler as `Error('Test setup: the response schemas could not be loaded.', { cause })`.

## Relationships
- It is called at module scope by the module specs, including the listed `note-*`, `notes-list-view`, `store`, `schemas-i18n`, `use-note-transition`, `admin-key-view`, `footer-operator` and `operator-identity-block` specs. Its own comment cites about 174 call sites.
- It imports `./fake-session.ts`, the `@/kernel/*` registries, `@/i18n`, `@/infrastructure/locale-overrides.ts`, the HTTP `validate` and `response-schema-lookup` modules, and `@/modules`.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file doesn't import it directly.

## Notes
- The return type is `void` on purpose. Making it async would force every call site to change for a load that most specs never trigger.
- Under Vitest's default `MODE: 'test'`, `shouldValidateResponses()` is false, so response schemas are not loaded. Specs that stub `VITE_VALIDATE_RESPONSES=true` must await `loadResponseSchemas` themselves before their first request. The response-schema-map and http-validate-responses unit specs do this.
- Don't use it in specs that call `vi.resetModules()`. The reset gives the spec different copies of the core modules than the ones imported here, so those specs re-wire inline against their own fresh imports. The http-validate-responses unit spec is an example.
- The rethrow inside `.catch` is deliberate. It becomes an unhandled rejection, which fails the Vitest run, so a suite can't quietly run without validation.
