---
source: tests/unit/ui/secret-reveal-modal.spec.ts
source_sha256: e79eb8c08cac8dfff773ab411700965fbc0302c343fdecae656327dc5fa62efc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:29:37.358709+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/secret-reveal-modal.spec.ts

## Purpose
Vitest unit tests for `SecretRevealModal.vue`, the dialog that shows a one-time secret. It guards the copy-to-clipboard button, whose failure path used to be silent. If `copyToClipboard` resolved `false`, the visitor believed the secret was copied, and the dialog gave no way back to it after closing. The file also covers dialog ownership, ARIA naming and slot rendering.

## Key elements
- **`vi.hoisted` mocks** — `addMessageMock` and `copyToClipboardMock` are hoisted so both `vi.mock` factories can reference them. The import graph of `@guebbit/vue-toolkit` pulls in `@guebbit/js-toolkit` while the factories run.
- **`vi.mock('@guebbit/vue-toolkit')`** — keeps the real module (including the real `EToastType` enum) and replaces `useNotificationsStore` with `{ addMessage: addMessageMock }`.
- **`vi.mock('@guebbit/js-toolkit')`** — keeps the real module and replaces `copyToClipboard` with the mock.
- **`beforeAll` / `beforeEach`** — `beforeAll` calls `loadLocale('en')`. `beforeEach` clears `addMessageMock` and resets `copyToClipboardMock`.
- **`mountModal(props)`** — mounts the component with the `vuetify` and `i18n` plugins. `VDialog` is stubbed as a pass-through `<div v-if="modelValue">`, because the real one teleports to `document.body`.
- **`clickCopy(wrapper)`** — clicks `button[aria-label]`, the icon-only copy button.
- **Copying tests** — a `true` result toasts `enMessages.generic.copied` (from the English locale JSON). A `false` result toasts `enMessages.generic['secret-reveal-copy-failed']` with `EToastType.DANGER`.
- **Dialog ownership tests**:
  - The card shows `[data-test=secret-reveal-value]` while `secret` is set, and `[data-test=secret-reveal]` disappears when `secret` is set to `undefined`.
  - Two instances on one page have distinct `.v-card-title` ids, and each `aria-labelledby` matches its title id.
- **Slot tests** — the default slot content renders inside `[data-test=secret-reveal]`, and nothing extra renders when no slot is passed.

## Relationships
The file has no graph neighbors. Its only interactions are through imports and mocks:
- Mocks `useNotificationsStore` from `@guebbit/vue-toolkit` and `copyToClipboard` from `@guebbit/js-toolkit`.
- Uses `@/ui/vuetify` and `@/i18n` (`i18n`, `loadLocale`) as global plugins.

## Notes
- The async assertions use `vi.waitFor` after the click, because the toast fires after the mocked promise resolves.
- Only the first and last tests use `mountModal`. The two-instance and slot tests repeat the `VDialog` stub inline.
- Modal visibility is driven purely by whether the `secret` prop is set (`v-if="modelValue"` on the stub).
