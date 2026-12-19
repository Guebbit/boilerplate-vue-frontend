---
source: tests/support/unit/fake-session.ts
generated_at: 2026-12-19T04:36:02.233427+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets unit tests sign in and out without depending on the module that owns the real sign-in (`account`). The core's `isAuth` is `hasSession && viewer`, and `hasSession` is answered by whichever `SessionCredential` is registered. This file registers a fake credential instead of writing a token into a store the spec doesn't depend on. It imports only `@/infrastructure/session`, which imports no `@api`. This lets the setup file import it while a spec's hoisted `vi.mock('@api')` can still bind.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that holds a session and does nothing else. `hasSession` returns `true`, `authorize` and `noteActivity` are no-ops, `restore` resolves, and `onUnauthorized` rejects with the given error.
- `wireSessionCredential(credential?)`: registers the credential the enabled modules declared, or none, and remembers it for later restoration.
- `restoreWiredCredential()`: re-registers the remembered credential, so one test's sign-in or sign-out doesn't reach the next. A file that never wired gets none.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` merged with optional `Partial<SessionCredential>` overrides. Specs use the overrides to assert that the shell delegates to the credential, for example the bearer header or a 401. It does not set the viewer.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument, which forgets the viewer and its rules.

## Relationships
- `tests/support/unit/wire-modules.ts` is the likely caller of `wireSessionCredential`. Its `wireModulesIntoCore` is the source named in the comments for the wired credential.
- `tests/support/unit/setup.ts` imports this file, which is why it must stay free of `@api` imports. It is the natural place for the per-test `restoreWiredCredential` reset.
- The specs `tests/unit/app/forget-viewer-queries.spec.ts`, `tests/unit/app/layout-default.spec.ts`, `tests/unit/infrastructure/session.spec.ts`, `tests/unit/kernel/history-link.spec.ts` and `src/modules/notes/tests/note-target-links.spec.ts` are consumers of the sign-in and sign-out helpers.

## Notes
- It depends on `registerSessionCredential`, `useSessionStore` and the `SessionCredential` type from `@/infrastructure/session.ts`.
- `signInForTest` only supplies the session half of auth. A spec must set the viewer itself for `isAuth` to be true.
- `signOutForTest` clears both halves that the core can see: the credential and the viewer.
- `wiredCredential` is module-level state, so each spec file keeps its own wired credential.
