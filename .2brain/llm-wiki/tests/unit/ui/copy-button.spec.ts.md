---
source: tests/unit/ui/copy-button.spec.ts
generated_at: 2026-12-19T06:46:37.427520+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/copy-button.spec.ts

## Purpose
Unit tests for the `CopyButton.vue` molecule (imported via the alias `@/ui/molecules/CopyButton.vue`), the icon button that copies a single text. The clipboard is mocked, so the tests check only the button's own contract. A glyph is always rendered, the accessible name comes from the caller, and a click copies exactly the given text.

## Key elements
- `copyToClipboardMock`: a `vi.hoisted` mock that replaces `copyToClipboard` from `@guebbit/js-toolkit`. The rest of the toolkit is kept through `importOriginal`. It is reset before each test and resolves `true`.
- `mountButton()`: mounts `CopyButton` with props `text` (an IBAN string), `label` (`'Copy the IBAN'`) and `failureKey` (`'generic.secret-reveal-copy-failed'`). It also passes a `data-test="copy-iban"` attribute and installs the `vuetify` and `i18n` plugins.
- Test "renders an icon, named by the caller, with the caller's test hook": checks that an `svg` exists, that the `button` has `aria-label` equal to `label`, and that the wrapper carries the `data-test` attribute.
- Test "copies exactly the given text on click": triggers a click on the `button` and asserts that `copyToClipboardMock` was called with the `text` prop.

## Relationships
No graph neighbors are listed. The file imports these modules directly through aliases or packages:
- `@/ui/vuetify` provides the Vuetify plugin.
- `@/i18n` provides `i18n` and `loadLocale`.
- `@guebbit/js-toolkit` is partially mocked.
- `pinia` supplies a fresh active Pinia before each test.

## Notes
- `beforeAll` loads the `en` locale, so the labels and messages are resolved in English.
- The `failureKey` prop is passed in but never asserted. Failure handling is not covered here.
- The click test returns the promise chain from `trigger('click')` instead of using `async`/`await`.
