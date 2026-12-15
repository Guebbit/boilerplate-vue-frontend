---
source: tests/unit/ui/copy-button.spec.ts
source_sha256: 6cac4e1d46b1dd61a4119d29c1f66bc8f77ef7db624db11a3e3b6068fcefe0ae
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:40:23.105935+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/copy-button.spec.ts

## Purpose
Vitest unit spec for the `CopyButton.vue` molecule (`src/ui/molecules/CopyButton.vue`), the icon button that copies a single text. It mocks the clipboard and asserts only the button's own contract: a glyph is always rendered, the accessible name comes from the caller, and a click copies exactly the given text.

## Key elements
- **`copyToClipboardMock`**: a `vi.hoisted` mock standing in for `copyToClipboard` from `@guebbit/js-toolkit`. The `vi.mock` call spreads the real module and overrides only this export.
- **`beforeAll`**: loads the `en` locale via `loadLocale`.
- **`beforeEach`**: sets a fresh Pinia, resets the mock, and makes it resolve `true`.
- **`mountButton()`**: mounts `CopyButton` with these props:
  - `text`: `'IT60X0542811101000000123456'`
  - `label`: `'Copy the IBAN'`
  - `failureKey`: `'generic.secret-reveal-copy-failed'`
  - attribute `data-test="copy-iban"`
  - plugins: `vuetify` and `i18n`
- **Test 1**: checks that an `svg` icon exists, that the `button` has `aria-label` equal to the caller's label, and that the root element carries the caller's `data-test` attribute.
- **Test 2**: clicks the button and checks that `copyToClipboardMock` was called with the exact text.

## Relationships
The graph lists no neighbors, so the spec has no recorded dependency-graph interactions. From its imports, it uses the component under test, the Vuetify plugin (`@/ui/vuetify`), `i18n` and `loadLocale` from `@/i18n`, and `@guebbit/js-toolkit` (partially mocked).

## Notes
- The spec does not test the failure path. `failureKey` is passed in, but nothing asserts what happens when the copy fails, and the mock always resolves `true`.
- The second test returns the promise chain instead of using `async`/`await`.
