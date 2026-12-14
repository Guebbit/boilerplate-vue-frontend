---
source: tests/unit/ui/copy-button.spec.ts
generated_at: 2026-12-14T09:26:16.257517+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/copy-button.spec.ts

## Purpose
Vitest unit spec for the `CopyButton.vue` molecule, an icon button that copies a single text. The clipboard is mocked, so the tests check only the button's own contract: it always renders a glyph, its accessible name comes from the caller, and a click copies exactly the given text.

## Key elements
- `copyToClipboardMock` (created via `vi.hoisted`): a `vi.fn()` that replaces `copyToClipboard` from `@guebbit/js-toolkit`. The rest of the toolkit is kept through `importOriginal`.
- `beforeAll(() => loadLocale('en'))`: loads the English locale before the tests run.
- `beforeEach`: sets a fresh Pinia, resets the mock, and makes it resolve `true`.
- `mountButton()`: mounts `CopyButton` with these props and attrs:
  - `text`: `'IT60X0542811101000000123456'`
  - `label`: `'Copy the IBAN'`
  - `failureKey`: `'generic.secret-reveal-copy-failed'`
  - `data-test`: `'copy-iban'`
  - plugins: `vuetify` and `i18n`
- Tests in `describe('CopyButton')`:
  - Renders an `svg` icon. The `button` has `aria-label` equal to the label, and the root keeps the caller's `data-test` attribute.
  - Clicking the button calls `copyToClipboardMock` with exactly the given text.

## Relationships
No graph neighbors are listed, so the file has no tracked dependency-graph relationships. It imports the following modules directly:
- `@/ui/molecules/CopyButton.vue`: the component under test.
- `@/ui/vuetify`: the Vuetify plugin.
- `@/i18n`: provides `i18n` and `loadLocale`.
- `@guebbit/js-toolkit`: `copyToClipboard` is mocked.

## Notes
- The tests only cover the success path (the mock resolves `true`). `failureKey` is passed in, but no test asserts failure behavior.
- The click test returns the promise chain from `trigger('click')` instead of using `async`/`await`.
