---
source: src/modules/antibot/components/TurnstileStorageNote.vue
source_sha256: d51106e77914896feee3384d306b52c2338ef8c6dc85accffaa4eeac209a686e
context_sha256: f316a420b7adcd3e34c11149a0e1a01df66a9c5d577d8bc20c72f29c15ea8830
generated_at: 2026-12-14T10:36:51.586324+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/components/TurnstileStorageNote.vue

## Purpose
A small Vue component that adds a note to the cookies-and-storage table naming Cloudflare as a third party. It appears only when the configured human check is Cloudflare Turnstile. For any other provider, or while the public config is unknown, it renders nothing.

## Key elements
- `usesTurnstile` (ref, default `false`): true once the antibot config reports `provider === 'turnstile'`.
- `onMounted` hook: calls `fetchAntibotConfig()` and sets `usesTurnstile` from the returned envelope's `provider`. On failure it logs at debug level (`logger.debug('http', '[Cookies] human-check provider not read', error)`) and leaves the note hidden.
- `t` (from `useI18n`): translates the note text, key `browser-storage.turnstile`.
- Template: a single `<tbody v-if="usesTurnstile">` with one `<tr data-test="browser-storage-turnstile">` and a `<td colspan="7">` holding the translated text.

## Relationships
- `src/modules/antibot/config.ts`: provides `fetchAntibotConfig`, the only source of the provider value.
- `src/modules/antibot/index.ts`: per the file's doc comment, the component is contributed to the `privacy-storage` slot as one `<tbody>`. The registration itself is not in this file.
- `src/modules/antibot/tests/turnstile-storage-note.spec.ts`: the spec for this component. The `data-test="browser-storage-turnstile"` attribute is the likely hook for it.

## Notes
- The note is hidden by default and appears only after the async config fetch resolves, so it can show up after the rest of the table has rendered.
- Fetch errors are swallowed (debug log only). A failed read means no note is shown, not an error state.
- `colspan="7"` ties the row to the column count of the host table.
