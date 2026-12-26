---
source: src/modules/antibot/config.ts
source_sha256: f243f60166a56a46cd7c0cba3e3190108f8228b7021b60e9f64377eb2e771d79
context_sha256: 2aa9b0a5f57f7acdaf135b5c817965c287eb4af3679634ede281582f07ac0996
generated_at: 2026-12-24T23:37:33.636020+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/config.ts

## Purpose
Exposes the active human-check (antibot) provider configuration for this module. It reads the deployment's public config and returns the `antibot` section. The module's own widget and storage note use it, so it lives here and not in `src/infrastructure/http/antibot.ts`.

## Key elements
- `fetchAntibotConfig()` is the only export. It calls `loadConfig()` from `src/infrastructure/config.ts`, which returns a promise.
  - It resolves to `config.antibot`. This says which provider is active and holds what `HumanCheck.vue` needs to render its widget.
  - It rejects with `Error('The public config could not be read')` when `loadConfig()` yields a falsy value.

## Relationships
- Depends on `loadConfig` in `src/infrastructure/config.ts`. The returned `antibot` member is shared with every other reader of the public config.
- `src/modules/antibot/components/HumanCheck.vue` needs this data to render its widget. The file's docs name it as a consumer.
- `src/modules/antibot/components/TurnstileStorageNote.vue` is the other reader named in the file's docs, as the storage note.
- `src/modules/antibot/index.ts` and the specs `src/modules/antibot/tests/config.spec.ts`, `src/modules/antibot/tests/human-check.spec.ts` and `src/modules/antibot/tests/turnstile-storage-note.spec.ts` are graph neighbors. The file content doesn't show how they use it.

## Notes
- There is no caching or fallback here. Callers must handle the rejection when the config can't be read.
