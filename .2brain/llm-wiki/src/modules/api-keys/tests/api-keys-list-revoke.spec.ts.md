---
source: src/modules/api-keys/tests/api-keys-list-revoke.spec.ts
source_sha256: d8439f22f24ade9655e39dcf1a606d137e67e4698e8225eae7295c39bc191df3
context_sha256: a1785b4b891852e0124b4baf834d3e8c23a37365b22266c87d4e56af77086c76
generated_at: 2026-12-24T23:38:44.955415+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/api-keys-list-revoke.spec.ts

## Purpose
Vitest spec for the revoke confirmation in the `ApiKeysList` view. It checks the question's message text and its optional link to the audit trail filtered on that key. The link must appear only when the visitor holds `read:AuditLog` and the build includes the `AuditLog` route.

## Key elements
- `KEY`: fixture for one active key (`CI key`, `publicPrefix` `a1b2c3d4`, `actions.revoke: true`). Its stored audit name is `sk_` + `publicPrefix`.
- `vi.mock('@api', …)`: keeps the real module but replaces `listApiKeys` so it resolves to `[KEY]`.
- `makeRouter(withAudit)`: builds a memory-history router with `/:locale` and `RouterView`. Its children are `collectModuleRoutes(enabledModules)`, minus the route named `AuditLog` when `withAudit` is false.
- `signIn(canReadAuditLog)`: calls `signInForTest()`, sets an admin viewer on the session store, and sets tenant abilities to `[['read','AuditLog']]` or `[]`.
- `askRevoke(router)`: replaces `useDialogStore().confirm` with a mock that resolves `false`. It then navigates to `/en/api-keys`, mounts `ApiKeysList` with the router, vuetify and i18n, and clicks `[data-test=row-revoke]`. It returns the `DialogRequest` passed to `confirm`, and asserts `confirm` was called once.
- The `beforeEach` hook clears mocks, sets a fresh Pinia, and loads the `en` locale.

## Relationships
- `src/modules/api-keys/views/ApiKeysList.vue`: the component under test. The spec mounts it and reads the request built for its revoke action, which the comment attributes to `useRowActions`.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the tests run.
- `tests/support/unit/fake-session.ts`: provides `signInForTest()`, which `signIn` uses.
- `tests/unit/app/development-panel.spec.ts`: a neighbor in the dependency graph. This file doesn't reference it directly.
- Also uses `collectModuleRoutes` from `@/kernel/registry`, `enabledModules` from `@/modules`, `useSessionStore`, `useDialogStore`, and the `i18n`, `loadLocale` and `vuetify` setup.

## Notes
- The four tests cover these cases:
  - The message text, which is the same whether or not the visitor can read the audit log.
  - The link, for a visitor with `read:AuditLog`. It resolves to `/en/audit?audit-credential=sk_a1b2c3d4`, with an "opens in a new tab" label and a note that an empty list does not prove the key is safe.
  - No `link` property without `read:AuditLog`.
  - No `link` property when the audit route is absent from the build.
- The expected message is a hard-coded English string. It says that anything still using the key stops authenticating, that things it already set up, such as a webhook, keep running, and that the owner and other key managers are told by email.
- The absence tests use `not.toHaveProperty('link')`, so the key must be missing entirely, not just `undefined`.
