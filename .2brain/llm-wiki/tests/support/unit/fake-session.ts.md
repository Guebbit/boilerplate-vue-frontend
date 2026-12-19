---
source: tests/support/unit/fake-session.ts
generated_at: 2026-12-19T06:31:31.452704+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets a unit test sign in and out without depending on the `account` module that owns the real sign-in. The core's `isAuth` is `hasSession && viewer`, and `hasSession` asks whichever `SessionCredential` is registered. This file registers a fake credential instead of writing a token into a store the spec doesn't depend on. It imports only `src/infrastructure/session.ts` (imported as `@/infrastructure/session.ts`), which imports no `@api`. That lets the setup file import it while a spec's hoisted `vi.mock('@api')` can still bind.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that holds a session and does nothing else. `hasSession` returns `true`, `authorize`, `restore` and `noteActivity` are no-ops, and `onUnauthorized` rejects with the error it receives.
- `wireSessionCredential(credential?)`: registers the credential that the enabled modules declared, or none. It also remembers that credential for later resets.
- `restoreWiredCredential()`: re-registers the remembered credential, so one test's sign-in or sign-out doesn't reach the next. A file that never wired gets none.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` merged with optional `Partial<SessionCredential>` overrides. Overrides are for specs that assert the shell delegates to the credential, such as the bearer header or a 401. It doesn't set a viewer, so the spec sets that itself.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument, which forgets the viewer and its rules.

## Relationships
- `tests/support/unit/wire-modules.ts` is the expected caller of `wireSessionCredential`. Its `wireModulesIntoCore` registers the credential, per the `wiredCredential` doc comment.
- `tests/support/unit/setup.ts` imports this file. The no-`@api` import constraint exists for that reason. It is the likely place for the per-test `restoreWiredCredential` reset.
- The module specs (`account`, `api-keys`, `locales`, `notes`, `users`, `webhooks`) and `tests/unit/app/*` use `signInForTest` and `signOutForTest` to set up the session state they need.

## Notes
- The fake only covers the credential half of authentication. A spec that needs `isAuth` to be true must also set a viewer on the session store.
- Because `signInForTest` and `signOutForTest` replace the registered credential, each test relies on `restoreWiredCredential` to return to the file-level wiring.
