---
source: tests/unit/ui/use-copy-to-clipboard.spec.ts
generated_at: 2026-12-14T09:30:21.882840+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-copy-to-clipboard.spec.ts

## Purpose
Vitest unit tests for the `useCopyToClipboard` composable (`src/ui/composables/use-copy-to-clipboard.ts`). They check that the outcome of a copy always surfaces as a toast: a success message when the clipboard accepts the text, and the caller-supplied failure message, as a danger toast, when it does not.

## Key elements
- **`addMessageMock` / `copyToClipboardMock`**: created with `vi.hoisted` so they exist before the `vi.mock` factories run.
- **`vi.mock('@guebbit/vue-toolkit')`**: keeps the real module but replaces `useNotificationsStore` with a stub whose `addMessage` is `addMessageMock`.
- **`vi.mock('@guebbit/js-toolkit')`**: keeps the real module but replaces `copyToClipboard` with `copyToClipboardMock`.
- **`beforeAll`**: calls `loadLocale('en')` so the real English messages are available.
- **`beforeEach`**: clears `addMessageMock` and fully resets `copyToClipboardMock`.
- **`renderNothing`**: render function that returns `null`. The host component exists only to run `setup`.
- **`build()`**: mounts a throwaway component with the `i18n` plugin. Inside `setup` it calls `useCopyToClipboard('generic.secret-reveal-copy-failed')`, captures the returned `copy(text)` function and returns it. It throws if `setup` did not run.
- **Test: success**: the clipboard mock resolves `true`. Asserts the clipboard received `'req-0123456789'` and `addMessage` was called exactly once with the English `generic.copied` message.
- **Test: failure**: the clipboard mock resolves `false`. Asserts `addMessage` was called exactly once with the English `generic['secret-reveal-copy-failed']` message and `EToastType.DANGER`.

## Relationships
- Tests the `useCopyToClipboard` composable, imported through the `@/ui/composables/use-copy-to-clipboard.ts` alias.
- Uses `i18n` and `loadLocale` from the `@/i18n` alias, and the English locale messages imported from the `@/locales` alias.
- Mocks `useNotificationsStore` from `@guebbit/vue-toolkit` and `copyToClipboard` from `@guebbit/js-toolkit`. It imports `EToastType` from the toolkit unmocked.
- No other files are linked to this one in the dependency graph.

## Notes
- The composable has to run inside a component's `setup`, since it reads its contexts there (injected i18n and the notifications store). That is why `build()` mounts a component.
- Expected toast text comes from the real English locale messages rather than hard-coded strings, so tests follow locale edits.
- The success toast is asserted with only the message argument, and the failure toast with the message plus `EToastType.DANGER`.
