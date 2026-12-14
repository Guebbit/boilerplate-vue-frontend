---
source: src/ui/vuetify/theme.ts
source_sha256: 37ee2b2caec26ba55c70c8cb89eaa33380be9ec2995b0c3194cd2df7945dcbe4
context_sha256: 96db6c7c95985ae4802287e4efcbbbf7cb75e4d08a3bea90e97922c2ecd5b2bb
generated_at: 2026-12-14T08:37:16.570068+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/theme.ts

## Purpose
Holds the Vuetify theme as plain data: the light and dark colour maps, Vuetify's variation settings, and a few literal colour lists. It is kept separate from `index.ts` because that file builds the Vuetify instance (importing `vuetify/styles`, the icon set and a storage read), which a lint rule or a spec can't load. This file imports only the `ThemeDefinition` type, so tooling and the app read the same colours.

## Key elements
- `light`: the light `ThemeDefinition` (`dark: false`). It sets the palette (primary orange, secondary cyan, tertiary purple), explicit `on-*` colours for WCAG AA contrast, status colours (`error`, `success`, `warning`, `info`), a `focus` ring colour and a `link` text colour. It also sets `variables['medium-emphasis-opacity']` to `0.82`.
- `dark`: the dark counterpart (`dark: true`). Primary and secondary are swapped (cyan leads, orange second), and the same keys are defined. Its `satisfies` clause forces it to have exactly the colour and variable keys of `light`.
- `variations`: configures generated `-lighten-N` / `-darken-N` variants. Families are `primary`, `secondary` and `tertiary`, with 2 lighten and 2 darken steps. Names like `primary-darken-1` exist only through this block.
- `VARIATION_FAMILIES`: the same three families as a tuple of literals (`as const`). `ThemeColor` derives variant names from it, whereas `variations.colors` is typed as a mutable `string[]` for Vuetify.
- `VUETIFY_DEFAULT_COLORS`: the colour names Vuetify defines in every theme, whether or not the theme declares them (e.g. `surface-bright`, `surface-light`). Templates may use these names.

## Relationships
- `src/ui/vuetify/index.ts`: builds the Vuetify instance from this data. This file exists so that `index.ts`'s side-effect imports stay out of the data.
- `scripts/design-policy.ts`: reads the same colours (along with the `local/theme-token` lint rule, per the module header) without loading Vuetify.
- `tests/cross-cutting/design-tokens.spec.ts`: reads these exports directly, so the spec checks the colours the app runs on.

## Notes
- The status colours (`success`, `warning`, `info`, light `error`) are deliberately dark. Vuetify's default `VAlert` `tonal` variant draws the colour as text over its own 12% wash, so the token must reach 4.5:1 against that wash.
- `link` is separate from `primary` because the brand orange `#ff9800` is only about 2:1 as text on white.
- `focus` is near-black in the light theme and cyan in the dark theme, so the ring reaches 3:1 against what it overlays.
- `medium-emphasis-opacity` is `0.82` in both themes, up from Vuetify's lower default, so secondary text stays legible.
- Breakpoints live in the display config, not here. Ownership of the tokens and the reason Tailwind only aliases them are documented in `docs/understand/design-system.md`.
