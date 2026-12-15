---
source: tests/support/unit/fake-session.ts
generated_at: 2026-12-14T12:03:40.252415+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets unit tests sign in and out without depending on the module that owns sign-in (`account`). The core's `isAuth` is `hasSession && viewer`, and `hasSession` is answered by whichever `SessionCredential` is registered. Specs outside `account` therefore register a fake credential rather than writing a token into a store they don't depend on. The file imports only the session infrastructure (`@/infrastructure/session.ts`), which imports no `@api`. This lets the setup file import it while a spec's hoisted `vi.mock('@api')` can still bind.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that reports a session (`hasSession` returns `true`) and does nothing else. `authorize` and `noteActivity` are no-ops, `restore` resolves, and `onUnauthorized` rejects with the error it receives.
- `wireSessionCredential(credential?)`: registers the credential that the enabled modules declared, or none. It also remembers that credential for later resets.
- `restoreWiredCredential()`: re-registers the remembered credential. It is meant to run after every test, so one test's sign-in or sign-out never reaches the next. A file that never wired gets none.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` with optional `Partial<SessionCredential>` overrides. Overrides are for specs asserting that the shell delegates to the credential (the bearer header, a 401). It does not set a viewer, which is left to the spec.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument, so the viewer and its rules are forgotten.

## Relationships
- `tests/support/unit/wire-modules.ts` is the likely caller of `wireSessionCredential` (its `wireModulesIntoCore` is named in the file's comments). `tests/support/unit/setup.ts` imports this file and is where the per-test reset belongs.
- The module specs listed as neighbors (`account`, `api-keys`, `locales`, `notes`, `users`, `webhooks`) and `tests/unit/app/*` (`development-panel.spec.ts`, `forget-viewer-queries.spec.ts`) use these helpers to establish a signed-in or signed-out state.

## Notes
- Keep this file free of `@api` imports, directly or transitively. Otherwise the setup file's import would defeat specs' hoisted `vi.mock('@api')`.
- `signInForTest` only supplies the credential. A spec that needs `isAuth` to be true must also set the viewer itself.
- `signOutForTest` clears the credential outright and does not fall back to the wired one. `restoreWiredCredential` is what returns to the wired state.
