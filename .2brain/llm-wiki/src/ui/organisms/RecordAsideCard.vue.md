---
source: src/ui/organisms/RecordAsideCard.vue
source_sha256: ffa18cdaf351760c4b07841941fadf5e471e57a5100702e6501de426ac8dea26
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:33:12.921870+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/RecordAsideCard.vue

## Purpose
The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can feed it.

## Key elements
- **Props**
  - `title` (required): the tile's title.
  - `description` (required): the tile's body text.
  - `accent?` (`ThemeAccent`): accent of the icon tile. `CardInfo` defaults it to `primary`.
  - `fields?` (`DetailFieldRow[]`): the labelled rows under the tile, in order.
- **Slots**
  - `icon`: the icon inside the accent tile. `CardInfo` falls back to its own icon if the slot is not provided.
  - default: content rendered after the rows.
- **Template**
  - A `CardDetail` rendered `as="aside"` with `flex flex-col gap-4`.
  - Inside it: a `CardInfo` tile, then an `ItemDetailField` for each `fields` row, then the default slot.
  - Each row maps `label`, `value` and `icon`, and sets `data-test` from `row.test`.

## Relationships
The graph lists no neighbors for this file. In the source it composes `CardDetail`, `CardInfo` and `ItemDetailField`, and uses the `DetailFieldRow` and `ThemeAccent` types. These are imported components and types, not graph-listed dependencies.

## Notes
- Rows are keyed by `row.label`, so labels should be unique within `fields`.
- The `icon` slot is forwarded to `CardInfo` only when the caller supplies it (`v-if="$slots.icon"`). Otherwise `CardInfo` uses its own default icon.
