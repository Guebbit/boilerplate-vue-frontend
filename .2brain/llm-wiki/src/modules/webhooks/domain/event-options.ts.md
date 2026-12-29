---
source: src/modules/webhooks/domain/event-options.ts
source_sha256: e223204364468c1f93dd7d078d0efef5786a3476cf3fb3d252794f5324974133
context_sha256: 438e66c6055a78d7fbdef9a556ff060691a9642fc15e55d719134e3f68b71918
generated_at: 2026-12-29T06:12:14.459120+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/domain/event-options.ts

## Purpose
Pure helpers behind the webhook "events" field. They decide which events can be picked, how a pick is normalised, and when the form must lock. Whether an event can be picked comes from `actions.subscribe` on each catalogue entry, which the server sets. The client does not re-derive the read rule.

## Key elements
- **`EventOption`** – type: a `WebhookEventCatalogEntry`, or a synthetic `{ name: '*', actions }` entry for "All events". The catalogue holds only real events, so it has no `*` entry.
- **`eventOptions(catalogue)`** – returns `*` first, then the catalogue entries. `*` is subscribable only if the catalogue is non-empty and every entry is subscribable. An empty catalogue (not loaded yet) therefore refuses `*`.
- **`nextEventChoice(shown, picked)`** – returns the field value after a pick, keeping `*` and event names mutually exclusive:
  - If `*` was not shown, picking `*` yields `['*']`.
  - If `*` was shown and a name was added, `*` is dropped.
  - Otherwise `picked` passes through as a copy.
- **`shownEventTypes(stored)`** – if a stored filter contains `*` beside names, shows only `['*']`, since `*` already covers them.
- **`eventOptionProps(entry)`** – Vuetify `item-props` callback. It returns `{ disabled, 'aria-disabled' }`, both true when the entry's `actions.subscribe` is false. It accepts a bare string too, because Vuetify asks about chosen values that are not among the options (for example before the catalogue loads). Strings are never disabled. `aria-disabled` is there because Vuetify's disabled list item does not tell screen readers.
- **`isStreamLocked(stored, catalogue)`** – true if any non-subscribable catalogue entry is named in `stored`, or if `stored` contains `*`. The server rejects url/events changes on such a subscription with 403 `WEBHOOK_EVENT_READ_REQUIRED`, so the form locks those two fields instead of offering a save that fails.

## Relationships
- Used by the webhook views `WebhookCreate.vue`, `WebhookEdit.vue`, `WebhookTarget.vue` and `WebhooksList.vue`, and re-exported or consumed through `src/modules/webhooks/index.ts`.
- Covered by `tests/event-options.spec.ts`.
- Depends only on the `WebhookEventCatalogEntry` type from `@types`.

## Notes
- All functions are pure and return fresh arrays. They never mutate their inputs.
- With an empty catalogue, `isStreamLocked` is always false, because it finds no matching entry. This is also the not-yet-landed case, so a locked subscription may briefly look editable.
