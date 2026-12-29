---
source: tests/support/unit/fake-session.ts
source_sha256: d25a1b3970c9a568e46f22d009ea13c1d8564bb41b0511bd0349b1e63824f1ee
context_sha256: bd7fbd78b5997d3b6b72299d36e71655745c81be432dc564766b824a8f41e965
generated_at: 2026-12-29T06:19:08.316996+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fake-session.ts

## Purpose
Lets a unit test sign in and out without depending on the module that owns the real sign-in. The core's `isAuth` is `hasSession && viewer`, and `hasSession` answers to whichever `SessionCredential` is registered. Specs outside `account` therefore register a fake credential instead of writing a token into a store they don't depend on.

## Key elements
- `FAKE_CREDENTIAL` (private): a `SessionCredential` that reports `hasSession: () => true`. `authorize`, `restore` and `noteActivity` do nothing. `onUnauthorized` rejects with the error it receives.
- `wireSessionCredential(credential?)`: registers the credential a spec file wired (what the enabled modules declared, or `undefined`). It also remembers that credential for later resets.
- `restoreWiredCredential()`: re-registers the remembered credential, so one test's sign-in or sign-out doesn't leak into the next. A file that never wired gets none.
- `signInForTest(overrides?)`: registers `FAKE_CREDENTIAL` merged with optional `Partial<SessionCredential>` overrides. Use overrides for specs that assert the shell delegates to the credential, such as the bearer header or a 401. It doesn't set the viewer.
- `signOutForTest()`: registers no credential and calls `useSessionStore().setViewer()` with no argument. That clears the viewer and its rules.

## Relationships
- Depends only on `@/infrastructure/session.ts`, using `registerSessionCredential`, `useSessionStore` and the `SessionCredential` type.
- The listed module specs (account, api-keys, locales, notes, personal-tokens) use it to put the app in a signed-in or signed-out state. Each spec sets the viewer itself.
- The setup file imports this module. It presumably calls `wireSessionCredential` and `restoreWiredCredential` around each file and test, though the setup file isn't shown.

## Notes
- This file deliberately imports no `@api`, directly or transitively. The setup file imports it, so a spec's hoisted `vi.mock('@api')` can still bind.
- Signing in gives the core a session only. A spec must set the viewer itself for `isAuth` to be true.
- Signing out covers only the two halves the core can see: the credential and the viewer.
