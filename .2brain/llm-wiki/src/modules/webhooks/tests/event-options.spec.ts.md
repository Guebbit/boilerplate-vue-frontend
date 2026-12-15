---
source: src/modules/webhooks/tests/event-options.spec.ts
source_sha256: 4c7fde505f32a6321618a7e68d2770973fb45b772cabd694bcaa68962f6ee0ea
context_sha256: 886571e881ce57ef79579d63f40e0094d085b9311d4863bac6615b3a48d6ba24
generated_at: 2026-12-14T11:21:46.973110+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/event-options.spec.ts

## Purpose
Vitest spec for the two decisions the webhook forms take from the event catalogue: whether an event option is pickable, and whether a stored filter locks the url and events fields. It pins down behavior of the helpers in `src/modules/webhooks/domain/event-options.ts`.

## Key elements
- `CATALOGUE`: fixture of `WebhookEventCatalogEntry` items, modelling a manager who can subscribe to `note.published` (`subscribe: true`) but not `user.updated` (`subscribe: false`).
- `eventOptionProps` tests: asserts that mapping the catalogue gives `disabled` of `[false, true]`, so options the caller may not subscribe to are disabled.
- `isStreamLocked` tests:
  - Locked when the filter names an event the caller may not read (`['note.published', 'user.updated']`).
  - Locked for `['*']` when the catalogue includes an unreadable event.
  - Open for a filter of only readable events (`['note.published']`).
  - Open for `['*']` when every entry has `subscribe: true`.
  - Open for `['*']` against an empty catalogue, so nothing is locked before the catalogue has loaded.

## Relationships
- Imports `eventOptionProps` and `isStreamLocked` from `src/modules/webhooks/domain/event-options.ts`, the only module under test.
- Uses the `WebhookEventCatalogEntry` type from `@types`.

## Notes
- The tests treat `actions.subscribe` as the readability check. A filter is locked when any named event (or any event, for `*`) has `subscribe: false`.
- The empty-catalogue case is deliberate: the stream stays unlocked until the catalogue loads.
