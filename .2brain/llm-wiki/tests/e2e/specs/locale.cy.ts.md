---
source: tests/e2e/specs/locale.cy.ts
source_sha256: 1f9e22f94c2ee3a3a66dbc29e562a7865bae9dd3168801cd150520f52933fb23
context_sha256: 4d12ccdc707161f014ff4cdb5f91eada693a7569d14671d98ba1b0937a34a338
generated_at: 2026-12-14T11:53:25.150532+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/locale.cy.ts

## Purpose
Cypress end-to-end spec for the locale route prefix (`/:locale/…`). Every other spec visits `/en/…`, where translated and untranslated output look identical, so a broken `loadLocale` could leave them all green. This spec exercises the locale layer in a non-English language: the router's `:locale` segment, the `localeChoice` guard, the dynamic dictionary import, and `<html lang>`. It is tagged `requires-module: none`.

## Key elements
- **`describe('Italian locale')`** visits `/it` directly and checks:
  - the home page renders and `<html lang>` is `it`;
  - the legal page heading reads "Note legali";
  - login form labels are in Italian;
  - a validation error ("Controlla l'indirizzo email") is in Italian. This covers schemas defined as module constants, where a message frozen at import would show English.
  - a validation error already on screen is re-translated when the language changes. The test starts on `/en/login` and uses the in-app switcher, because a `cy.visit` would reload the page and discard the error.
- **`describe('switching the language in place')`** opens `/en/legal` and switches to Italian through `[data-test=language-switcher]` and `[data-test=language-option-it]`. It asserts `lang="it"`, that the URL moves under `/it`, and that the heading changes from "Legal notice" to "Note legali".
- **`describe('the saved preference')`**:
  - A guest's switch writes nothing to any account: after switching to Italian, logging in as the seed user still ends up on `lang="en"`.
  - A registered user's choice persists. They log in, switch to Italian, log out, and wait until `seedAccount('user').email` is gone from the page. They then log in again through the English login form and land on `lang="it"` at `/it`.
- **`describe('a locale only the API has')`** checks that `es` appears in the switcher (`language-option-es`) even though the app has no dictionary or `.env` entry for it. The manifest announces it at boot.

## Relationships
- Imports `seedAccount` from `tests/support/e2e/scenario.ts`, used only to get the seed user's email so the test can confirm the session has ended.

## Notes
- Every `beforeEach` visits a page and then calls `cy.restore()`. The "saved preference" suite visits `/en` again afterwards.
- The language-change tests go through the switcher on purpose. It does a `router.replace` on the same route record, so the component instance and any displayed error survive.
- The logout check uses the viewer chip (the user's email) rather than a nav label, because that is independent of locale.
- The registered user's preference is described as written by `PATCH /account`, read back from the whoami response, and re-applied at the next login. A guest's language lives only in the tab and its URL.
- Product-specific locale behaviour (activation of `es` and per-key fallback) lives in a module-level spec at `src/modules/<name>/tests/e2e/locale.cy.ts`, not here.
