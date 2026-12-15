---
source: src/ui/types.ts
source_sha256: f18b10351d8c874fcb7d94d97f58114890d568b2d39e44c56ecf9918363a8737
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:34:02.454201+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/types.ts

## Purpose
Shared UI-layer types for organisms and molecules. They live in their own module so neither side of the union has to import the other. The file contains only types, with no runtime code.

## Key elements
- `ThemeColor`: every colour name a template can pass to a Vuetify `color` prop or a `--v-theme-*` variable. It covers:
  - the base colours: declared keys of `light['colors']` that are not `on-*`, plus `VUETIFY_DEFAULT_COLORS`;
  - the generated variants, such as `primary-darken-1` and `tertiary-lighten-2`;
  - the `on-*` text colour for each of those.

  Typing a script-side map as `Record<Status, ThemeColor>` makes `vue-tsc` reject typos and Vuetify palette names. A template lint rule can't follow a value that reaches the template through a variable.
- `ThemeAccent`: `ThemeColor` narrowed to `'primary' | 'secondary' | 'tertiary'`. It is the single type for the accent prop on UI organisms. That prop is called `variant` on `CardInfo` and `Home`, and `accent` on `CardMaterialStat` and `ItemDetailLayout`.
- `DetailFieldRow`: one labelled row of a record's summary card (`RecordAsideCard`). The caller supplies an already-translated `label` and an already-formatted `value`.
  - `label` is also the row's key, so it must be unique within a card.
  - `value` is optional and may be `string`, `number` or `null`. An empty value renders the dash placeholder.
  - `icon` is an optional `Component` shown in the row's accent tile.
  - `test` is an optional test hook.
- `AllOptional<T>`: resolves to `T` if every field is optional, otherwise `never`. List-page filter types use it so that `{}` ("no filters") is a valid `T`. Reset and URL hydration build exactly that value.

Internal, not exported: `VariationLevel` (`1 | 2`), `BaseThemeColor`, and `VariationColor`.

## Relationships
The graph lists no neighbours. The file imports types only:
- `Component` from `vue`.
- `light`, `VARIATION_FAMILIES` and `VUETIFY_DEFAULT_COLORS` from `@/ui/vuetify/theme`, via `import type`. The colour types are derived from the theme, so they follow it automatically.

Per the doc comments, the consumers are `RecordAsideCard`, `CardInfo`, `Home`, `CardMaterialStat`, `ItemDetailLayout` and list-page filter types.

## Notes
- `VariationLevel` must match the lighten/darken steps that `variations` generates in the theme. `tests/cross-cutting/design-tokens.spec.ts` compares the names this type produces against the ones Vuetify generates. It fails if a step is added to `variations` without updating `VariationLevel`.
- A filter type with a required field makes `AllOptional<T>` evaluate to `never`, so the call fails to compile.
