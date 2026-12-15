---
source: src/modules/account/composables/use-password-strength.ts
source_sha256: 638be6b7de9965ec89c02ed5165d2451bbee173af3d9b96c6b3bd50c9b421a47
context_sha256: 8b7126cd3e3c2b8322783b067e83e61ca9a5d628c0043f8425f5aac73df0bfe8
generated_at: 2026-12-14T10:12:01.006413+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/composables/use-password-strength.ts

## Purpose
Vue composable that computes a local, advisory password strength score (zxcvbn, 0–4) reactively as a password changes. It makes no network calls and is deliberately separate from `use-password-breach-check.ts`, so a page using only one doesn't pay for the other (this file never touches the network; the breach check never loads zxcvbn's dictionaries).

## Key elements
- `usePasswordStrength(password: Ref<string>)` (exported): watches the ref (with `immediate: true`) and returns `{ score }`, where `score` is a `ref<0 | 1 | 2 | 3 | 4 | undefined>`. It is `undefined` for an empty field or until the dictionary chunk has loaded.
- `loadZxcvbn()` (module-private): lazily builds one shared `ZxcvbnFactory` from dynamic `import()`s of `@zxcvbn-ts/core`, `language-common` and `language-en`. It merges the common and English dictionaries, and uses the common adjacency graphs and the English translations. The promise is cached in module-level `zxcvbnPromise`, so all password fields on all pages share one instance.

## Relationships
- `src/modules/account/components/PasswordStrengthMeter.vue` is the neighbor that presents the score. Its exact usage isn't visible in this file.
- `src/modules/account/index.ts` and `src/modules/account/tests/use-password-strength.spec.ts` are the module's entry point and the test file for this composable. Neither's contents are shown here.

## Notes
- **Advisory only:** the score must never block submission. The schema and the server's own checks are the actual gate.
- **Lazy loading:** the dictionaries (a few MB) load on first use via dynamic `import()`, so Vite splits them into their own chunk. A signup page doesn't pay for them before a password field is focused.
- **Failure handling:** if the load fails (e.g. offline), the cached promise is reset to `undefined`, so the next keystroke retries. The caller swallows the error, so the meter simply doesn't show.
- **Stale results:** after the async load, the score is written only if `password.value` still equals the candidate that triggered the check. Newer keystrokes or an emptied field therefore win.
- The check is fire-and-forget (`void ... .then`). There is no debounce; it runs on every change.
