---
source: src/ui/organisms/CardInfo.vue
source_sha256: 37eccb2dfc64eab35039595e1b7c156da1e0f0612a0acf0f7feff0c3b67768c4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:34:10.093692+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/CardInfo.vue

## Purpose
An icon-tile info card for the UI kit. It shows a gradient square tinted with a theme accent, next to a title and a description. The only logic is picking the tile's gradient classes from the accent. The rest is layout.

## Key elements
- **Props**
  - `title` (string): the card heading.
  - `description` (string): the body text.
  - `accent` (optional `ThemeAccent`): the theme accent for the icon tile. It defaults to `primary`.
- **`ACCENT_CLASSES`**: a constant that maps `primary`, `secondary` and `tertiary` to Tailwind gradient classes: `bg-linear-to-br from-<accent> to-<accent>-darken-1 text-on-<accent>`.
- **`accentClass`**: a computed value that returns `ACCENT_CLASSES[props.accent ?? 'primary']`.
- **Template**: a `v-card` with a grid layout (`grid-cols-term`, `gap-4`, `p-5`). The left cell is a rounded `size-21` tile with `aria-hidden="true"`. The right cell holds an `h3` title (`wrap-anywhere`) and a `p` description (`opacity-80`).
- **`icon` slot**: it lets callers replace the tile content. By default it renders the lucide `Info` icon at size 28.

## Relationships
- The dependency graph lists no neighbors, so this file has no tracked interactions with other project files.
- It uses the `ThemeAccent` type, `computed` from `vue`, the `Info` icon from `lucide-vue-next`, and the Vuetify `v-card` component.
- The prop doc comment says `accent` is named to match the other theme-color props in the kit (`CardMaterialStat`, `ItemDetailLayout`).

## Notes
- The `darken-1` variants come from the Vuetify theme `variations` config, not from this file.
- `ACCENT_CLASSES` is deliberately a top-level `*_CLASSES` const so the Tailwind lint can read the class strings. Building class names dynamically would defeat that.
- The icon tile is `aria-hidden`, so anything placed in the `icon` slot is hidden from assistive tech. Don't put meaningful content there.
