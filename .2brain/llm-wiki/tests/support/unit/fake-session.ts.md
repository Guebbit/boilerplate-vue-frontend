---
source: tests/support/unit/fake-session.ts
source_sha256: d25a1b3970c9a568e46f22d009ea13c1d8564bb41b0511bd0349b1e63824f1ee
context_sha256: 994a31a6e09d7e6b6319cbd1acf214229a42c3e5bb4a8f27245e61518465d837
generated_at: 2026-12-29T05:15:23.957857+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets unit tests sign in and out without the module that owns sign-in. The core's `isAuth` is `hasSession && viewer`, and `hasSession` answers to whichever `SessionCredential` is registered. A spec outside `account` registers a fake credential instead of writing a token into a store it doesn't depend on.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that reports a session (`hasSession` returns `true`). Its other members do nothing: `authorize` and `noteActivity` are no-ops, `restore` resolves, and `onUnauthorized` rejects with the error it receives.
- `wireSessionCredential(credential?)`: registers the credential a spec file wired. It also stores that credential in a module-level variable so it can be restored later.
- `restoreWiredCredential()`: re-registers the stored wired credential. If the file never wired one, it registers none. This keeps one test's sign-in or sign-out from reaching the next.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` with `overrides` merged over it. Overrides are for specs that assert the shell delegates to the credential, such as the bearer header or a 401. It doesn't set a viewer, so the spec sets that itself.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument. This clears the viewer and its rules.

## Relationships
- Imports only `registerSessionCredential`, `useSessionStore` and the `SessionCredential` type from `@/infrastructure/session.ts`.
- `tests/support/unit/setup.ts` imports this file, and `tests/support/unit/wire-modules.ts` is a neighbor. Together they presumably call `wireSessionCredential` with the credential that `wireModulesIntoCore` gets from the enabled modules, and `restoreWiredCredential` after each test. The file's own comments say `wireModulesIntoCore` registers the credential and the reset runs after every test.
- The note, app, router, infrastructure and kernel specs listed as neighbors use it for sign-in and sign-out state. These are `note-create-view`, `note-edit-unsaved`, `note-target-links`, `forget-viewer-queries`, `layout-default`, `fresh-page`, `session.spec` and `history-link`.

## Notes
- This file must import only `@/infrastructure/session`, which itself imports no `@api`. The setup file imports this one, so an `@api` import here could stop a spec's hoisted `vi.mock('@api')` from binding.
- A full sign-out takes both halves. The core only sees the credential and the viewer, and `signOutForTest` clears both. `signInForTest` covers only the credential half.
