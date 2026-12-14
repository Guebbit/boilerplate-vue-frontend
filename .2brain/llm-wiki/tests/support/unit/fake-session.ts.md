---
source: tests/support/unit/fake-session.ts
generated_at: 2026-12-14T08:51:56.560435+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets unit tests sign in and out without depending on the module that owns the real sign-in. The core's `isAuth` is `hasSession && viewer`, and `hasSession` defers to whichever `SessionCredential` is registered. A spec outside `account` therefore registers a fake credential instead of writing a token into a store it doesn't otherwise use.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that always reports a session (`hasSession: () => true`). Its other members are no-ops, except that `onUnauthorized` rejects with the error it receives.
- `wireSessionCredential(credential?)`: registers the credential that `wireModulesIntoCore` produced for the current spec file, and stores it as the baseline to restore.
- `restoreWiredCredential()`: re-registers the stored baseline credential. If the file never wired one, it registers none.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` merged with optional partial overrides. Use the overrides when a spec asserts that the shell delegates to the credential, for example the bearer header or a 401.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument. This clears the viewer and its rules.

## Relationships
- `tests/support/unit/setup.ts` imports this file, and `wire-modules.ts` is the natural caller of `wireSessionCredential`. Per the doc comment, `wireModulesIntoCore` registers the credential, and the file's reset after each test puts it back through `restoreWiredCredential`.
- Specs such as `forget-viewer-queries.spec.ts`, `layout-default.spec.ts`, `session.spec.ts`, `history-link.spec.ts` and `note-target-links.spec.ts` are the likely consumers of `signInForTest` and `signOutForTest`. `session.spec.ts` would use the overrides to check how the session shell delegates to the credential.

## Notes
- The file deliberately imports no `@api`, directly or transitively. It depends only on `@/infrastructure/session.ts` (`registerSessionCredential`, `useSessionStore`, `SessionCredential`). The setup file imports this one, so a spec's hoisted `vi.mock('@api')` can still bind.
- `signInForTest` does not set a viewer. The spec must set one itself.
- Sign-out is two steps, clearing the credential and clearing the viewer, and `signOutForTest` does both.
- The wired credential is module-level state. It is per spec file, and it survives each test's sign-in and sign-out.
