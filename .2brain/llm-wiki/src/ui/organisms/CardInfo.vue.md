---
source: src/ui/organisms/CardInfo.vue
source_sha256: 37eccb2dfc64eab35039595e1b7c156da1e0f0612a0acf0f7feff0c3b67768c4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:25:05.884323+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/CardInfo.vue

## Purpose
An icon-tile info card: a square tile with a gradient background keyed to a theme accent, next to a title and a description. The only logic is choosing the tile's accent classes; everything else is layout.

## Key elements
- **Props**
  - `title` (string): card title.
  - `description` (string): card body text.
  - `accent` (optional `ThemeAccent`): theme accent for the icon tile. It defaults to `primary`. The name `accent` matches other theme-color props in the kit (`CardMaterialStat`, `ItemDetailLayout`).
- **`ACCENT_CLASSES`**: maps `primary`, `secondary` and `tertiary` to Tailwind gradient classes. Each is `bg-linear-to-br from-<accent> to-<accent>-darken-1 text-on-<accent>`. The `darken-1` variation comes from the Vuetify theme `variations` config.
- **`accentClass`**: a computed that returns `ACCENT_CLASSES[props.accent ?? 'primary']`.
- **Template**: a `v-card` grid (`grid-cols-term`, `p-5`, `gap-4`). It holds the icon tile (`size-21`, rounded, `aria-hidden="true"`) and a block with an `<h3>` title and a `<p>` description at 80% opacity. The title uses `wrap-anywhere`.
- **`icon` slot**: replaces the tile's content. The default is the lucide `Info` icon at size 28.

## Relationships
- The graph lists no neighbors, so no interactions with other project files are visible.
- It depends on external libraries only: `computed` from `vue`, the `Info` icon from `lucide-vue-next`, and Vuetify's `v-card`.

## Notes
- `ACCENT_CLASSES` is deliberately a top-level `*_CLASSES` const, so the Tailwind lint can read the class strings.
- The icon tile is `aria-hidden`, so any icon passed through the `icon` slot is hidden from assistive tech. Meaning must be conveyed by the title and description.
