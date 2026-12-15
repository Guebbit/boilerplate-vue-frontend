---
source: src/modules/antibot/tests/turnstile-storage-note.spec.ts
source_sha256: f031f307642a24c5ab4067d277b80c4c3c59ae7ae08f85e6d45d9038cc5c6be8
context_sha256: 0c59b7a725aeef9248386f8e047b4e704141431df81e8f06bb489aabe8b38d43
generated_at: 2026-12-14T10:38:10.690273+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/turnstile-storage-note.spec.ts

## Purpose
Vitest spec for the `TurnstileStorageNote` component. The component names Cloudflare as a third party under the privacy page's storage table, and only when the human check is Turnstile. These tests verify that conditional rendering.

## Key elements
- **`config(provider)`**: helper that builds a mock antibot config answer. It sets `provider`, empty `parameters`, and `rungs` of `{ identityBudgets: true, emailPolicy: 'off' }`, the rest of the antibot member the note does not read.
- **`mountNote()`**: mounts `TurnstileStorageNote` with the Vuetify plugin, then awaits `flushPromises()` so the provider read settles. It resolves to the wrapper.
- **`beforeEach`**: resets the `fetchAntibotConfig` mock between tests.
- **Test "names Cloudflare only when the human check is Turnstile"**: with provider `'none'`, `[data-test="browser-storage-turnstile"]` must not exist. With provider `'turnstile'`, it must exist.
- **Test "leaves the note out when the provider could not be read"**: `fetchAntibotConfig` rejects, and the element must not render.

## Relationships
- **`src/modules/antibot/components/TurnstileStorageNote.vue`**: the component under test. It is mounted directly and checked through the `data-test="browser-storage-turnstile"` selector.
- **`src/modules/antibot/config.ts`**: its `fetchAntibotConfig` export is mocked in this spec. Each test controls the provider answer by resolving or rejecting it.

## Notes
- `vue-i18n`'s `useI18n` is mocked so `t(key)` returns the key itself. Text assertions would therefore see i18n keys, not translations.
- The tests chain `.then()` and return the promise rather than using `async`/`await`.
- The first test mounts twice in one test, once per provider, by changing the mock's resolved value in between.
- A failed config fetch is expected to fail closed: the note is not shown.
