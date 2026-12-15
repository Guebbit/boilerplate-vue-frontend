---
source: src/modules/antibot/config.ts
generated_at: 2026-12-14T10:36:59.294584+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/config.ts

## Purpose
Provides the human-check (antibot) provider configuration for the deployment, read from the public config. It lives in this module rather than `src/infrastructure/http/antibot.ts` because its only readers are this module's widget and its storage note.

## Key elements
- `fetchAntibotConfig()`: calls `loadConfig()` from `src/infrastructure/config.ts` and resolves with the `antibot` member of the public config. This identifies the active provider and supplies what `HumanCheck.vue` needs to render its widget. It rejects with `Error('The public config could not be read')` when `loadConfig()` resolves to a falsy value.

## Relationships
- Depends on `loadConfig` from `src/infrastructure/config.ts` as the source of the public config.
- Its readers are `src/modules/antibot/components/HumanCheck.vue` (the widget) and `src/modules/antibot/components/TurnstileStorageNote.vue` (the storage note), per the file's module doc.
- `src/modules/antibot/index.ts` and the specs `src/modules/antibot/tests/config.spec.ts`, `src/modules/antibot/tests/human-check.spec.ts` and `src/modules/antibot/tests/turnstile-storage-note.spec.ts` are graph neighbors. The file itself shows no direct interaction with them.

## Notes
- The returned `antibot` object is the same member shared with every other reader of the public config. It is not a copy.
- Callers must handle rejection when the config can't be read.
