---
source: tests/e2e/specs/locale.cy.ts
source_sha256: 4576cb762751fea795398dbc187053db6a1b73aa559a5d3fff0eeb98ded5bb6c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:44:45.773359+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/locale.cy.ts

## Purpose
Cypress end-to-end spec covering the locale route prefix. Every other spec visits `/en/…`, where translated and untranslated output look identical, so the locale layer (router `:locale` segment, `localeChoice` guard, dynamic dictionary import via `loadLocale`, `<html lang>`) was never really tested. This spec exercises it in Italian.

## Key elements
- **`describe('Italian locale')`**: `beforeEach` visits `/it` and calls `cy.restore()`.
  - Visiting `/it` checks that `#home-page` exists and `<html>` has `lang="it"`.
  - Visiting `/it/login` checks that `#admin-key-page` exists and that the Italian strings "Chiave di amministrazione" and "Continua" appear.
- **`describe('switching the language in place')`**: `beforeEach` visits `/en` and calls `cy.restore()`.
  - One test starts at `/en/login` and sees "Admin key".
  - It clicks the first `[data-test=language-switcher]`, then `[data-test=language-option-it]`.
  - It then asserts that `<html lang>` is `it`, the URL includes `/it/login`, "Chiave di amministrazione" is shown, and "Admin key" is gone.

## Relationships
No graph neighbors, so there are no tracked dependencies on other files. The spec is self-contained apart from the page markup it drives in the browser (the `data-test` hooks `language-switcher` and `language-option-it`, and the element IDs `#home-page` and `#admin-key-page`).

The header comment `// requires-module: none` indicates it needs no optional module.

## Notes
- The switch test checks for the behavior the file's comment describes: same tab, no reload, and the URL follows the chosen locale.
- Assertions match on literal translated text, so changes to the Italian or English dictionary strings will break them.
