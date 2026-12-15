---
source: src/ui/organisms/CardMaterialStat.vue
source_sha256: 174c81eb29986ef09b136b1b37b274e68eee52fbef88c16a61b11ae51c9942b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:31:46.022463+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/CardMaterialStat.vue

## Purpose
A small stat tile built on Vuetify's `v-card`. It shows an uppercase title, a large headline value, and an optional subtitle. A colored top border is keyed to a theme accent. The border string is the only logic in the file, and the rest is layout.

## Key elements
- **Props**
  - `title: string`: the stat label.
  - `value: string | number`: the headline value. The caller formats it.
  - `subtitle?: string`: an optional secondary line under the value. It renders only when set (`v-if`).
  - `accent?: ThemeAccent`: the accent for the top border. It defaults to `primary`.
- **`border` (computed)**: builds the Vuetify `border` prop string `t-lg <accent> opacity-100`. This gives a 4px top edge in the accent colour at full opacity.
- **Template**: a `v-card` with `min-w-44`, containing a `v-card-text` with three paragraphs:
  - the title (extra small, medium weight, uppercase, wide tracking, 80% opacity);
  - the value (`text-2xl`, semibold, `wrap-anywhere`);
  - the optional subtitle (small, 80% opacity).

## Relationships
This file has no graph neighbors, so it has no tracked interactions with other files in the dependency graph. It imports only `computed` from `vue` and the `ThemeAccent` type (type-only).

## Notes
- Only the top border is visible. The card has no other border, so the all-sides colour class that Vuetify adds shows only on top.
- The component does no formatting. `value` is rendered as given.
- `wrap-anywhere` on the value lets long strings wrap instead of overflowing the tile.
