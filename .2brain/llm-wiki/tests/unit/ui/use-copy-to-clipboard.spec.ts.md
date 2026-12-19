---
source: tests/unit/ui/use-copy-to-clipboard.spec.ts
source_sha256: 61c5b0f139eda27d031dfa8dc0c473a6b67bf1f6fc74c307233bf48adcb17b74
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:49:35.739385+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-copy-to-clipboard.spec.ts

## Purpose
Vitest unit tests for the `useCopyToClipboard` composable (`src/ui/composables/use-copy-to-clipboard.ts`). They verify that the outcome of a copy is always surfaced as a toast: a success message when the clipboard accepts the text, or the caller-supplied failure message as a danger toast when it doesn't.

## Key elements
- **`addMessageMock` / `copyToClipboardMock`**: created with `vi.hoisted` so they exist before the `vi.mock` factories run.
- **`vi.mock('@guebbit/vue-toolkit')`**: keeps the real module but replaces `useNotificationsStore` with a stub exposing only `addMessage`.
- **`vi.mock('@guebbit/js-toolkit')`**: keeps the real module but replaces `copyToClipboard` with the mock.
- **`beforeAll`**: loads the `en` locale via `loadLocale('en')`.
- **`beforeEach`**: clears `addMessageMock` and fully resets `copyToClipboardMock`.
- **`renderNothing`**: render function that returns `null`.
- **`build()`**: mounts a throwaway component with the `i18n` plugin and calls `useCopyToClipboard('generic.secret-reveal-copy-failed')` in its `setup`. It returns the resulting `copy(text)` function and throws if `setup` never ran.
- **Tests**:
  - Clipboard resolves `true`: `copyToClipboard` is called with the text, and `addMessage` is called exactly once with `enMessages.generic.copied`.
  - Clipboard resolves `false`: `addMessage` is called exactly once with `enMessages.generic['secret-reveal-copy-failed']` and `EToastType.DANGER`.

## Relationships
- No dependency-graph neighbors are listed, so no interactions with other tracked files are documented here.
- Imports (not graph neighbors): `useCopyToClipboard` from the composable under test, `i18n` and `loadLocale` from `@/i18n`, the English locale messages for expected strings, and `EToastType` from `@guebbit/vue-toolkit`.
- Mocks `@guebbit/vue-toolkit` and `@guebbit/js-toolkit`.

## Notes
- The composable is run inside a mounted component's `setup` because it reads its contexts (the i18n plugin and notifications store) there.
- Expected texts come from the English locale file, so the assertions follow translation changes rather than hard-coded strings.
- The success toast is asserted with only the message, with no toast type argument. The failure toast is asserted with `EToastType.DANGER`.
