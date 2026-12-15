---
source: tests/support/unit/fake-session.ts
generated_at: 2026-12-15T05:26:26.450253+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets unit tests sign in and out without depending on the module that owns the real sign-in. The core's `isAuth` is `hasSession && viewer`, and `hasSession` answers to whichever `SessionCredential` is registered. A spec outside `account` therefore registers a fake credential instead of writing a token into a store it doesn't depend on. The file imports only `@/infrastructure/session`, which imports no `@api`. This lets the setup file import it while a spec's hoisted `vi.mock('@api')` can still bind.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that holds a session and does nothing else. `hasSession` returns `true`, `authorize`, `restore` and `noteActivity` are no-ops, and `onUnauthorized` rejects with the error it receives.
- `wireSessionCredential(credential?)`: registers the credential that the enabled modules declared, or none, and remembers it as the file's wired credential.
- `restoreWiredCredential()`: re-registers the remembered credential. It runs after each test so one test's sign-in or sign-out never reaches the next. A file that never wired restores `undefined`.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` merged with the `Partial<SessionCredential>` overrides. Use overrides when a spec asserts that the shell delegates to the credential (the bearer header, a 401). It does not set the viewer, which is left to the spec.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument, so the viewer and its rules are forgotten.

## Relationships
- `tests/support/unit/setup.ts` and `tests/support/unit/wire-modules.ts` are the support-layer neighbors. The module doc says the setup file imports this one, and `wireSessionCredential` and `restoreWiredCredential` are the hooks for the wiring and per-test reset, with `wireModulesIntoCore` named as the caller that registers the credential.
- `src/modules/notes/tests/note-target-links.spec.ts`, `tests/unit/app/forget-viewer-queries.spec.ts`, `tests/unit/app/layout-default.spec.ts` and `tests/unit/kernel/history-link.spec.ts` are specs in the dependency graph. The file's purpose suggests they use `signInForTest` and `signOutForTest` for session state, but the file content doesn't confirm which helper each one calls.
- `tests/unit/infrastructure/session.spec.ts` covers the infrastructure session code this file builds on, and `signInForTest` overrides suit it for delegation assertions.

## Notes
- Sign-in and sign-out here cover only what the core can see: the credential, plus the viewer being cleared on sign-out. Sign-in leaves setting the viewer to the spec.
- The file builds on `registerSessionCredential`, `useSessionStore` and the `SessionCredential` type from `@/infrastructure/session.ts`.
- Keep the imports free of `@api`. Adding one would break the hoisted `vi.mock('@api')` binding in specs.
