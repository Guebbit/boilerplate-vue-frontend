---
source: tests/support/unit/fake-session.ts
source_sha256: d25a1b3970c9a568e46f22d009ea13c1d8564bb41b0511bd0349b1e63824f1ee
context_sha256: 63c127f3f4e69201b49a35ff974af3056a61561533a0752d5df619dfb6e75771
generated_at: 2026-12-24T23:48:23.347662+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets unit tests sign in and out without depending on the module that owns the real sign-in. The core's `isAuth` is `hasSession && viewer`, and `hasSession` answers to whichever `SessionCredential` is registered. A spec outside `account` therefore registers a fake credential instead of writing a token into a store it doesn't depend on. The file imports only `src/infrastructure/session.ts`, which imports no `@api`. The setup file can therefore import it, and a spec's hoisted `vi.mock('@api')` can still bind.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that reports a session (`hasSession` returns `true`). Its other members do nothing: `authorize` and `noteActivity` are no-ops, `restore` resolves, and `onUnauthorized` rejects with the error it receives.
- `wireSessionCredential(credential?)`: registers the credential that the enabled modules declared, or none. It also remembers that credential for later restoration.
- `restoreWiredCredential()`: re-registers the remembered credential, so one test's sign-in or sign-out doesn't leak into the next. A file that never wired gets none.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` with optional `Partial<SessionCredential>` overrides. Overrides are for specs that assert the shell delegates to the credential, such as the bearer header or a 401. It doesn't set the viewer, which each spec sets itself.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument, so the viewer and its rules are forgotten.

## Relationships
- `tests/support/unit/setup.ts` and `tests/support/unit/wire-modules.ts` are the support files. From the code, `wire-modules.ts` presumably calls `wireSessionCredential` (the doc comment mentions `wireModulesIntoCore`), and `setup.ts` presumably calls `restoreWiredCredential` after each test. Neither call is visible in this file.
- The module specs listed as neighbors (`account`, `api-keys`, `locales`, `notes`, `users`, `webhooks`) and `tests/unit/app/development-panel.spec.ts` and `forget-viewer-queries.spec.ts` import it to establish signed-in or signed-out state. The helpers they use are not visible here.

## Notes
- Sign-in sets only the credential. Specs must set the viewer themselves, because `isAuth` also needs one.
- Sign-out clears both halves the core can see: the credential and the viewer.
- `wiredCredential` is module-level state, per spec file. Restoring puts back what the file wired, not an empty state.
- It depends on `registerSessionCredential`, `useSessionStore` and the `SessionCredential` type from `src/infrastructure/session.ts`.
