---
source: src/ui/types.ts
source_sha256: f18b10351d8c874fcb7d94d97f58114890d568b2d39e44c56ecf9918363a8737
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:36:30.859818+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/types.ts

## Purpose
Shared UI-layer types used across organisms and molecules. They live in their own module so that neither side of the union has to import the other. The file is type-only: it holds the theme colour typing, the accent type, a detail-row shape, and a filter-type helper.

## Key elements
- `ThemeColor` is every colour name a template may pass to a Vuetify `color` prop or a `--v-theme-*` variable. It is the union of the base colours, their generated `lighten`/`darken` variants, and an `on-*` text colour for each.
  - Base colours are the keys declared in `light.colors` (excluding `on-*` keys) plus `VUETIFY_DEFAULT_COLORS`.
  - Variants are built from `VARIATION_FAMILIES`, with steps 1 and 2 (e.g. `primary-darken-1`, `tertiary-lighten-2`).
  - Typing a script-side status map as `Record<Status, ThemeColor>` makes `vue-tsc` reject typos and Vuetify palette names. A template lint rule can't follow a map that reaches the template through a variable.
- `ThemeAccent` is `'primary' | 'secondary' | 'tertiary'`, extracted from `ThemeColor`. It is the single type for the accent prop on UI organisms. The prop is named `variant` on `CardInfo` and `Home`, and `accent` on `CardMaterialStat` and `ItemDetailLayout`.
- `DetailFieldRow` is one labelled row of a record's summary card (`RecordAsideCard`).
  - `label` is required, already translated, and also serves as the row key, so it must be unique within a card.
  - `value` is optional (`string | number | null`). An empty value renders the dash placeholder.
  - `icon` is an optional `Component` shown in the row's accent tile.
  - `test` is an optional test hook.
- `AllOptional<T>` resolves to `T` when every field of `T` is optional, and to `never` otherwise. A list page's filter type must satisfy it so that `{}` ("no filters", as built by reset and URL hydration) is a valid `T`. A filter type with a required field makes the call fail to compile.

Only `ThemeColor`, `ThemeAccent`, `DetailFieldRow` and `AllOptional` are exported. `VariationLevel`, `BaseThemeColor` and `VariationColor` are internal helpers.

## Relationships
The graph lists no neighbours. The file has type-only imports from `vue` (`Component`) and `@/ui/vuetify/theme` (`light`, `VARIATION_FAMILIES`, `VUETIFY_DEFAULT_COLORS`). Its comments name these consumers:
- `RecordAsideCard` uses `DetailFieldRow`.
- `CardInfo`, `Home`, `CardMaterialStat` and `ItemDetailLayout` use `ThemeAccent`.

## Notes
- `VariationLevel` is hand-maintained as `1 | 2`. If `variations` gains a step and this type isn't updated, a design-tokens test comparing the generated colour names fails.
- `ThemeColor` is derived from the theme's `light.colors` keys, so adding a colour to the theme changes the type automatically.
