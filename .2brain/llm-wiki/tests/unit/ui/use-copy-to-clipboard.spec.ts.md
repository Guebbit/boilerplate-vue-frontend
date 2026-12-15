---
source: tests/unit/ui/use-copy-to-clipboard.spec.ts
source_sha256: 61c5b0f139eda27d031dfa8dc0c473a6b67bf1f6fc74c307233bf48adcb17b74
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:46:43.559957+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-copy-to-clipboard.spec.ts

## Purpose
Vitest unit tests for the `useCopyToClipboard` composable (`src/ui/composables/use-copy-to-clipboard.ts`). They check that the outcome of a copy always appears as a toast: a success message when the clipboard accepts the text, or the caller-supplied failure message as a danger toast when it does not.

## Key elements
- **`addMessageMock` / `copyToClipboardMock`**: `vi.fn()` mocks created with `vi.hoisted`, so they exist before the `vi.mock` factories run.
- **`vi.mock('@guebbit/vue-toolkit')`**: keeps the real module but replaces `useNotificationsStore` with a stub that returns `{ addMessage: addMessageMock }`.
- **`vi.mock('@guebbit/js-toolkit')`**: keeps the real module but replaces `copyToClipboard` with `copyToClipboardMock`.
- **`beforeAll` / `beforeEach`**: `beforeAll` loads the `en` locale with `loadLocale('en')`. `beforeEach` clears `addMessageMock` and resets `copyToClipboardMock`.
- **`renderNothing`**: a render function that returns `null`. The host component exists only to run `setup`.
- **`build()`**: mounts a throwaway component with the `i18n` plugin. Its `setup` calls `useCopyToClipboard('generic.secret-reveal-copy-failed')`. It returns the resulting `copy(text)` function, and throws if `setup` never ran.
- **Test: success**: `copyToClipboardMock` resolves `true`. The test expects the clipboard to be called with `'req-0123456789'`. It expects exactly one toast with `enMessages.generic.copied`.
- **Test: failure**: `copyToClipboardMock` resolves `false`. The test expects exactly one toast with `enMessages.generic['secret-reveal-copy-failed']` and `EToastType.DANGER`.

## Relationships
- This file has no graph neighbors, so no links to other files in the dependency graph are documented.
- It imports and tests `useCopyToClipboard`, uses `i18n` and `loadLocale`, and reads the `en` locale messages to build the expected toast text. All of these are plain imports outside the graph.
- It mocks the notifications store from `@guebbit/vue-toolkit` and `copyToClipboard` from `@guebbit/js-toolkit`. It uses `EToastType` from the toolkit as-is.

## Notes
- The composable has to run inside a component's `setup`, because it reads Vue contexts such as i18n. That is why `build()` mounts a component.
- The tests return promises (`.then(...)`) rather than using `async`/`await`.
- The expected strings come from the real `en` locale file, not hardcoded literals. A change to those locale keys flows into the assertions.
