---
source: src/modules/api-keys/tests/api-keys-list-revoke.spec.ts
source_sha256: 2aac8ba3bc4460ab7e4b620fd3be499c35f271743be2a73e9b9747ec2f267377
context_sha256: a1785b4b891852e0124b4baf834d3e8c23a37365b22266c87d4e56af77086c76
generated_at: 2026-12-14T10:39:33.722585+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/api-keys-list-revoke.spec.ts

## Purpose
Vitest spec for the revoke confirmation in the API keys list (`ApiKeysList.vue`). It checks the confirmation message, and that the dialog request carries a link to the audit trail filtered on that key only when the visitor holds `read:AuditLog` and the build includes the `AuditLog` route.

## Key elements
- `KEY`: a fixture for one active, revocable key (`publicPrefix: 'a1b2c3d4'`). Its audit name is `sk_` + the prefix.
- `vi.mock('@api', ...)`: keeps the real exports but replaces `listApiKeys` so it returns just `KEY`.
- `makeRouter(withAudit)`: builds a memory-history router under `/:locale` from `collectModuleRoutes(enabledModules)`. When `withAudit` is false it drops the route named `AuditLog`.
- `signIn(canReadAuditLog)`: calls `signInForTest()`, sets an admin viewer, and sets tenant abilities to `read AuditLog` or to none.
- `askRevoke(router)`: replaces `useDialogStore().confirm` with a mock that resolves `false`. It then navigates to `/en/api-keys`, mounts the list, clicks `[data-test=row-revoke]`, and returns the `DialogRequest` passed to `confirm`. It asserts `confirm` was called once.
- `beforeEach`: clears mocks, sets a fresh Pinia, and loads the `en` locale.
- Test cases:
  - The message states that a revoke stops authentication immediately but leaves things like webhooks running. It is checked with no `read:AuditLog`.
  - With `read:AuditLog`, `link.to` resolves to `/en/audit?audit-credential=sk_a1b2c3d4`. The test also checks the link label and that the note contains "an empty list does not prove the key is safe".
  - Without `read:AuditLog`, the request has no `link` property.
  - Without the audit route, the request has no `link` property even with the ability.

## Relationships
- `src/modules/api-keys/views/ApiKeysList.vue`: the component under test. It is mounted and its `row-revoke` button is clicked.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time to wire modules into the core before the tests run.
- `tests/support/unit/fake-session.ts`: `signInForTest()` provides the base signed-in session state.
- `tests/unit/app/development-panel.spec.ts`: a neighbor in the graph, not referenced in this file's code.

## Notes
- The dialog request is built by `useRowActions`, per the inline comment. It has the shape `{ message, color, link? }`.
- The link tests use `request?.link` and throw if it is missing. The negative tests assert `not.toHaveProperty('link')`, so the key must be absent, not just undefined.
- The tests chain promises and return them instead of using `async`/`await`.
