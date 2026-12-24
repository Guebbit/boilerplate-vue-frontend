---
source: tests/support/unit/fake-session.ts
source_sha256: d25a1b3970c9a568e46f22d009ea13c1d8564bb41b0511bd0349b1e63824f1ee
context_sha256: 1ddac9a57b6c161d142d8fe603fc20c523df22659f9c8121b6876c43727b13bd
generated_at: 2026-12-24T04:19:44.929289+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets unit tests sign in and out without depending on the module that owns the real sign-in. The core's `isAuth` is `hasSession && viewer`, and `hasSession` answers to whichever `SessionCredential` is registered. A spec outside `account` therefore registers a fake credential instead of writing a token into a store it doesn't use. The file imports only `@/infrastructure/session`, which imports no `@api`. This lets the setup file import it while a spec's hoisted `vi.mock('@api')` can still bind.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that reports a session (`hasSession` returns `true`). `authorize`, `noteActivity` and `restore` do nothing, and `onUnauthorized` rejects with the error it receives.
- `wireSessionCredential(credential?)`: registers the credential that the enabled modules declared, or none. It also stores that credential as the file's "wired" credential.
- `restoreWiredCredential()`: re-registers the stored wired credential. It is meant to run after every test so sign-in state doesn't leak between tests. A file that never wired gets no credential.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` merged with `overrides`. Overrides are for specs that assert the shell delegates to the credential, such as the bearer header or a 401. It does not set the viewer, which the spec sets itself.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument, so the viewer is forgotten along with its rules.

## Relationships
- `tests/support/unit/setup.ts` and `tests/support/unit/wire-modules.ts` are the support files that manage the per-file wiring and per-test reset. `wire-modules.ts` evidently calls `wireSessionCredential`, since the code refers to `wireModulesIntoCore`. `setup.ts` imports this file, per the module header.
- `src/modules/notes/tests/note-target-links.spec.ts`, `tests/unit/app/forget-viewer-queries.spec.ts`, `tests/unit/app/layout-default.spec.ts`, `tests/unit/infrastructure/session.spec.ts` and `tests/unit/kernel/history-link.spec.ts` are specs in the dependency graph. They use these helpers to control session state.

## Notes
- Keep this file's imports free of `@api`. Otherwise the setup file would load it before a spec's hoisted `vi.mock('@api')` can take effect.
- The wired credential is module-level state. It is recorded per spec file and restored after each test.
- `signInForTest` only provides the `hasSession` half of `isAuth`. The viewer must be set separately.
