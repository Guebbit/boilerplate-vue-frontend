---
source: src/ui/organisms/CardMaterialStat.vue
source_sha256: 174c81eb29986ef09b136b1b37b274e68eee52fbef88c16a61b11ae51c9942b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:34:17.628917+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/CardMaterialStat.vue

## Purpose
A Vue single-file component that renders a stat tile: a title, a large headline value, and an optional subtitle. A colored top border, keyed to a theme accent, is the only logic. Everything else is layout.

## Key elements
- **Props** (via `defineProps`):
  - `title: string`: the stat label, shown as small uppercase text.
  - `value: string | number`: the headline value. The caller must format it already.
  - `subtitle?: string`: an optional secondary line under the value. It renders only when provided.
  - `accent?: ThemeAccent`: the theme accent for the top border. It defaults to `primary`.
- **`border` (computed)**: builds the Vuetify `border` prop string `` `t-lg ${accent ?? 'primary'} opacity-100` ``. That is a 4px top edge in the accent colour at full opacity.
- **Template**: a `v-card` (`min-w-44`) containing a `v-card-text` with three `<p>` elements for the title, value and optional subtitle. Styling uses utility classes.

## Relationships
The dependency graph lists no neighbors, so there are no tracked interactions with other project files. The file imports `computed` from `vue`, and its template uses Vuetify's `v-card` and `v-card-text`.

## Notes
- The card has no other border, so the all-sides colour class that Vuetify adds shows only on the top edge.
- The value paragraph uses `wrap-anywhere`, so long values wrap instead of overflowing.
- The title and subtitle are rendered at `opacity-80`.
