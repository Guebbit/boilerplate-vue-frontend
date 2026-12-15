---
source: tests/unit/ui/copy-button.spec.ts
generated_at: 2026-12-14T12:42:25.658748+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/copy-button.spec.ts

## Purpose
Vitest unit spec for the `CopyButton.vue` icon button. The clipboard is mocked, so the tests check only the button's own contract: a glyph is always rendered, the accessible name comes from the caller, and a click copies exactly the given text.

## Key elements
- **`copyToClipboardMock`**: a `vi.hoisted` mock that replaces `copyToClipboard` from `@guebbit/js-toolkit`. The `vi.mock` call spreads the toolkit's other real exports through `importOriginal`.
- **`beforeAll`**: calls `loadLocale('en')` so i18n is ready.
- **`beforeEach`**: sets a fresh Pinia, resets the mock, and makes it resolve `true`.
- **`mountButton()`**: mounts `CopyButton` with the Vuetify and i18n plugins. It passes these props and attrs:
  - `text`: `'IT60X0542811101000000123456'`
  - `label`: `'Copy the IBAN'`
  - `failureKey`: `'generic.secret-reveal-copy-failed'`
  - `data-test`: `'copy-iban'`
- **Test "renders an icon…"**: checks that an `svg` exists, that the inner `button` has `aria-label` "Copy the IBAN", and that the wrapper keeps the caller's `data-test` attribute.
- **Test "copies exactly the given text on click"**: clicks the button and asserts the mock was called with the IBAN string.

## Relationships
No graph neighbors are listed, so this spec has no tracked dependency-graph relationships. It imports `CopyButton.vue`, the Vuetify and i18n setup, Pinia, `@vue/test-utils` and `@guebbit/js-toolkit` (partially mocked), but none of these are graph neighbors.

## Notes
- The failure path is not tested. `failureKey` is passed to the component, but nothing here exercises a failed copy, even though the mock could resolve `false`.
- The click test returns the promise chain instead of using `async`/`await`.
