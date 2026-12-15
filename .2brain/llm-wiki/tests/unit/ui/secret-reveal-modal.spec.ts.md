---
source: tests/unit/ui/secret-reveal-modal.spec.ts
source_sha256: e79eb8c08cac8dfff773ab411700965fbc0302c343fdecae656327dc5fa62efc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:45:52.287017+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/secret-reveal-modal.spec.ts

## Purpose
Vitest unit tests for `SecretRevealModal.vue`, a dialog that shows a one-time secret. They guard against a previously silent failure: when `copyToClipboard` resolved `false`, the visitor believed the secret was copied. They also cover the modal's dialog ownership, ARIA wiring and slot rendering.

## Key elements
- **`vi.hoisted` mocks** (`addMessageMock`, `copyToClipboardMock`): hoisted so both mock factories can run safely while `@guebbit/vue-toolkit` imports `@guebbit/js-toolkit`.
- **`vi.mock('@guebbit/vue-toolkit')`**: keeps the real exports, including the `EToastType` enum, and replaces `useNotificationsStore` with a store that only exposes the `addMessage` spy.
- **`vi.mock('@guebbit/js-toolkit')`**: keeps the real exports and replaces `copyToClipboard` with a spy.
- **`beforeAll` / `beforeEach`**: load the `en` locale once, then clear `addMessageMock` and reset `copyToClipboardMock` before each test.
- **`mountModal(props)`**: mounts the component with the Vuetify and i18n plugins. `VDialog` is stubbed as a pass-through `div` that renders only when `modelValue` is truthy, so the real overlay's teleport to `document.body` is avoided.
- **`clickCopy(wrapper)`**: clicks `button[aria-label]`, which is the copy button.
- **Test groups:**
  - *Copying the secret*:
    - Resolving `true` toasts `generic.copied`.
    - Resolving `false` toasts `generic['secret-reveal-copy-failed']` with `EToastType.DANGER`.
  - *Owning its dialog*:
    - The card shows the secret while it is set and disappears when `secret` becomes `undefined`.
    - Two instances on one page get distinct title ids, and each dialog's `aria-labelledby` matches its title id.
  - *What else the caller shows*:
    - The default slot renders inside `[data-test=secret-reveal]`.
    - Without a slot, nothing extra renders.

## Relationships
No graph neighbors are listed, so this file has no tracked dependency-graph connections. Its imports (the component under test, Vuetify and i18n setup, the English locale messages, and the `@guebbit` toolkit packages) are used only as described above.

## Notes
- Assertions use `data-test` selectors: `secret-reveal`, `secret-reveal-value` and `extra`.
- Toast text is read from the English locale messages, so the tests follow locale key changes instead of hard-coding strings.
- Toast assertions use `vi.waitFor` because the clipboard promise resolves asynchronously after the click.
- The `VDialog` stub is repeated inline in three tests rather than shared through `mountModal`.
