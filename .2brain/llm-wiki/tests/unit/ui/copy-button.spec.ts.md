---
source: tests/unit/ui/copy-button.spec.ts
source_sha256: 6cac4e1d46b1dd61a4119d29c1f66bc8f77ef7db624db11a3e3b6068fcefe0ae
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:01:17.829332+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/copy-button.spec.ts

## Purpose
Unit tests for `CopyButton.vue`, the icon button that copies a single text to the clipboard. The clipboard is mocked, so the tests check only the button's own contract: it always shows a glyph, its accessible name comes from the caller, and a click copies exactly the given text.

## Key elements
- **`copyToClipboardMock`**: a `vi.hoisted` mock that replaces `copyToClipboard` from `@guebbit/js-toolkit`. The `vi.mock` call keeps every other toolkit export through `importOriginal`.
- **`beforeAll`**: loads the `en` locale with `loadLocale('en')`.
- **`beforeEach`**: sets a fresh Pinia, resets the mock, and makes it resolve `true`.
- **`mountButton()`**: mounts `CopyButton` with these props and attrs:
  - `text`: `'IT60X0542811101000000123456'`
  - `label`: `'Copy the IBAN'`
  - `failureKey`: `'generic.secret-reveal-copy-failed'`
  - `data-test`: `copy-iban`
  - The Vuetify and i18n plugins are installed globally.
- **Test "renders an icon…"**: asserts that an `svg` exists, that the inner `button` has `aria-label` `Copy the IBAN`, and that the wrapper keeps the `data-test` attribute.
- **Test "copies exactly the given text on click"**: triggers a click on the button and asserts the mock was called with the IBAN string.

## Relationships
- The file has no graph neighbors, so it has no tracked dependency-graph links to other files.
- Outside the graph, it imports the component under test, `@/ui/molecules/CopyButton.vue`, and uses `@/ui/vuetify` and `@/i18n` (`i18n`, `loadLocale`) for setup.
- It mocks `copyToClipboard` from `@guebbit/js-toolkit`.

## Notes
- The tests don't cover the failure path, even though `failureKey` is passed in. They also don't cover the case where the mock resolves `false`.
- The click test returns the promise chain rather than using `async/await`.
