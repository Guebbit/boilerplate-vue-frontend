---
source: src/ui/organisms/RecordAsideCard.vue
source_sha256: ffa18cdaf351760c4b07841941fadf5e471e57a5100702e6501de426ac8dea26
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:35:36.476836+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/RecordAsideCard.vue

## Purpose
The right-hand summary card of a detail or edit page. It renders an accent tile with the record's title and description, then one labelled row per entry in `fields`, then any extra content from the default slot. It knows nothing about the record. Labels and values arrive already translated and formatted, so any module can use it.

## Key elements
- **Props**
  - `title` (required): the tile's title.
  - `description` (required): the tile's body text.
  - `accent?` (`ThemeAccent`): theme accent of the icon tile. `CardInfo` defaults it to `primary`.
  - `fields?` (`DetailFieldRow[]`): the labelled rows under the tile, in order.
- **Slots**
  - `icon`: the icon inside the accent tile. If absent, `CardInfo` falls back to its own icon.
  - `default`: content rendered after the rows.
- **Template**
  - A `CardDetail` rendered `as="aside"` with `flex flex-col gap-4`.
  - Inside it: a `CardInfo` with the title, description and accent, then an `ItemDetailField` per row, then the default slot.

## Relationships
None of the file's imports are listed as graph neighbors, so no graph-level interactions are documented. It composes `CardDetail`, `CardInfo` and `ItemDetailField` in its template and uses the `DetailFieldRow` and `ThemeAccent` types for its props.

## Notes
- Each row uses `row.label` as its `v-for` key, so labels should be unique within `fields`.
- A row's `test` value is bound to the `data-test` attribute on its `ItemDetailField`.
- The `icon` slot is forwarded to `CardInfo` only when the caller provides it (`v-if="$slots.icon"`). That lets `CardInfo`'s own fallback icon apply otherwise.
