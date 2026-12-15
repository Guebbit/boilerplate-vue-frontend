---
source: tests/unit/ui/use-copy-to-clipboard.spec.ts
generated_at: 2026-12-15T05:42:23.143973+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-copy-to-clipboard.spec.ts

## Purpose
Vitest unit tests for the `useCopyToClipboard` composable (imported from `@/ui/composables/use-copy-to-clipboard.ts`). They check that every copy attempt ends in a toast. A successful copy shows the success text. A refused copy shows the caller's own failure text as a danger toast.

## Key elements
- **`addMessageMock` / `copyToClipboardMock`**: created with `vi.hoisted` so they exist before the `vi.mock` factories run.
  - `@guebbit/vue-toolkit` is mocked with its original exports, except that `useNotificationsStore` returns `{ addMessage: addMessageMock }`.
  - `@guebbit/js-toolkit` is mocked with its original exports, except that `copyToClipboard` is `copyToClipboardMock`.
- **`beforeAll`**: calls `loadLocale('en')` so the real English messages are available.
- **`beforeEach`**: calls `mockClear` on the toast mock and `mockReset` on the clipboard mock.
- **`renderNothing`**: a render function that returns `null`.
- **`build()`**: mounts a throwaway component with the `i18n` plugin and calls `useCopyToClipboard('generic.secret-reveal-copy-failed')` in its `setup`. It returns the resulting `copy(text)` function, and throws if `setup` did not run.
- **Test 1**: the clipboard resolves `true`. The test expects `copyToClipboard` to be called with the text. It also expects exactly one toast, `enMessages.generic.copied`, with no type argument.
- **Test 2**: the clipboard resolves `false`. The test expects exactly one toast, `enMessages.generic['secret-reveal-copy-failed']`, with `EToastType.DANGER`.

## Relationships
- The dependency graph lists no neighbors, so there are no tracked interactions with other files.
- By import, it tests `useCopyToClipboard` and uses `i18n` and `loadLocale` from `@/i18n`.
- It also uses the English locale messages (imported as `enMessages`) for the expected toast text.
- It mocks `useNotificationsStore` from `@guebbit/vue-toolkit` and `copyToClipboard` from `@guebbit/js-toolkit`. It imports `EToastType` from the toolkit as well.

## Notes
- The composable has to run inside a component's `setup` because it reads its contexts there, which is why `build()` mounts a component.
- Expected toast text comes from the real English locale messages, so changing those strings does not break the tests. Renaming or removing the keys does.
- The tests return promises from `it` instead of using `async`/`await`.
