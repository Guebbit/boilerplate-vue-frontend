---
source: src/ui/organisms/CardInfo.vue
generated_at: 2026-12-14T11:31:36.404902+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/CardInfo.vue

## Purpose
An icon-tile info card. It shows a square tile with a gradient background keyed to a theme accent, next to a title and a description. Its only logic is choosing the tile's accent classes. Everything else is layout.

## Key elements
- **Props**
  - `title: string` is the card heading.
  - `description: string` is the body text.
  - `accent?: ThemeAccent` picks the tile's theme color. It defaults to `primary`.
- **`ACCENT_CLASSES`** is a top-level `as const` map from `primary`, `secondary` and `tertiary` to Tailwind classes. Each entry is a `bg-linear-to-br from-<accent> to-<accent>-darken-1 text-on-<accent>` gradient.
- **`accentClass`** is a computed that returns `ACCENT_CLASSES[props.accent ?? 'primary']`.
- **Template**
  - It renders a `v-card` laid out as a grid (`grid-cols-term`).
  - The icon tile is a `size-21`, `rounded-2xl` box marked `aria-hidden="true"`.
  - The title is an `<h3>` with `wrap-anywhere`. The description is a `<p>` at `opacity-80`.
- **Slot `icon`** replaces the tile's content. Its default is the lucide `Info` icon at size 28.

## Relationships
- The graph lists no neighbors, so no other files are known to interact with it.
- It uses the `ThemeAccent` type (from `@/ui/types.ts`), the `Info` icon from `lucide-vue-next`, and Vuetify's `v-card`. These are imports and framework components, not graph neighbors.

## Notes
- The `accent` prop is named to match other theme-color props in the kit (`CardMaterialStat`, `ItemDetailLayout`).
- The `darken-1` color variants come from the Vuetify theme `variations` config.
- `ACCENT_CLASSES` is kept as a top-level `*_CLASSES` const so the Tailwind lint can read the class strings.
- The icon tile is `aria-hidden`, so any icon passed through the slot is decorative only.
