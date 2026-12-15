---
source: src/modules/webhooks/domain/event-options.ts
source_sha256: 0d5bb6cd8edf294c3c9aaa1a03b7e20a1548986d86e300dd1804da482f7d66a3
context_sha256: d71a8dcc7ad7caaf47aac9999ef6901ed01957daa9f83d875480d3c0ed9b1102
generated_at: 2026-12-14T11:19:17.482719+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/domain/event-options.ts

## Purpose
Small domain helpers that turn the server's event catalogue into UI decisions for the webhook forms. Whether the caller may subscribe to an event comes from the catalogue's `actions.subscribe` flag, which the server sets because the caller holds the event's read rule. No client re-derives that rule.

## Key elements
- `eventOptionProps(entry)`: returns `{ disabled: boolean }` for a `WebhookEventCatalogEntry`, with `disabled` true when `actions.subscribe` is falsy. It is meant as Vuetify `item-props` for the events multiselect. Unreadable events still show but can't be picked.
- `isStreamLocked(stored, catalogue)`: returns true if any catalogue entry has `actions.subscribe` false and the stored `eventTypes` contains either `'*'` or that entry's `name`. In other words, the stored filter names an event the caller may not read.

## Relationships
- `src/modules/webhooks/views/WebhookCreate.vue` and `src/modules/webhooks/views/WebhookEdit.vue` are the form views that use these helpers. Create is the natural consumer of the option props. Edit is the natural consumer of the lock check.
- `src/modules/webhooks/tests/event-options.spec.ts` tests this module.
- `src/modules/webhooks/index.ts` is a graph neighbor of this file.
- It imports the `WebhookEventCatalogEntry` type from `@types`.

## Notes
- `isStreamLocked` exists because the server rejects a change of url or events on such a subscription with 403 `WEBHOOK_EVENT_READ_REQUIRED`. The form locks those two fields instead of offering a save that would fail.
- `'*'` counts as naming every event. A wildcard filter is therefore locked whenever the catalogue has at least one event the caller can't subscribe to.
- Both functions are pure and read only the passed-in catalogue and filter.
