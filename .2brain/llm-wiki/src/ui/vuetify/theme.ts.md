---
source: src/ui/vuetify/theme.ts
source_sha256: 37ee2b2caec26ba55c70c8cb89eaa33380be9ec2995b0c3194cd2df7945dcbe4
context_sha256: 96db6c7c95985ae4802287e4efcbbbf7cb75e4d08a3bea90e97922c2ecd5b2bb
generated_at: 2026-12-14T11:34:56.783924+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/theme.ts

## Purpose
Holds the app's Vuetify theme as plain data: the light and dark colour maps plus the settings for generated colour variations. It is kept separate from `index.ts`, which builds the Vuetify instance and pulls in styles, icons and a storage read. This file imports only a type, so lint rules, scripts and specs can load the same colours the app runs on.

## Key elements
- `light`: Light `ThemeDefinition` (`as const satisfies ThemeDefinition`). It sets brand colours (orange primary, cyan secondary, purple tertiary), explicit `on-*` colours for WCAG AA contrast, and surface and background colours. It also sets status colours (`error`, `success`, `warning`, `info`) and two custom tokens, `focus` (keyboard focus ring) and `link` (link text). Its `medium-emphasis-opacity` variable is `0.82`.
- `dark`: Dark theme with primary and secondary swapped (cyan leads, orange second). It is checked with `satisfies` against `light`'s shape: its colour keys must match `keyof typeof light.colors` and its variable keys must match `light.variables`. It also uses `0.82` for `medium-emphasis-opacity`.
- `variations`: `{ colors: ['primary','secondary','tertiary'], lighten: 2, darken: 2 }`. It controls which colours get `-lighten-N` / `-darken-N` variants, so names like `primary-darken-1` exist only through it.
- `VARIATION_FAMILIES`: The same three families as a readonly `as const` tuple. `ThemeColor` derives the variant names from it, while `variations.colors` is typed as a mutable `string[]` for Vuetify.
- `VUETIFY_DEFAULT_COLORS`: The colours Vuetify defines in every theme whether or not the theme declares them (for example `surface-bright` and `surface-light`).

## Relationships
- `src/ui/vuetify/index.ts`: Builds the Vuetify instance. This file exists so that module doesn't have to be imported just to read the colours.
- `scripts/design-policy.ts`: Reads these colour maps. The header comment names it as a consumer.
- `tests/cross-cutting/design-tokens.spec.ts`: Reads the same colours, which lets the spec check the real theme values. The header names this spec as a consumer.

## Notes
- The header also names the `local/theme-token` lint rule as a consumer. It points to `docs/understand/design-system.md` for ownership and for why Tailwind only aliases these colours.
- `error`, the status colours, `link` and `focus` are tuned for contrast, and the comments give measured ratios. `link` is separate from `primary` because the orange primary is too light to use as text on white.
- Status colours must pass against their own 12% tonal wash (`VAlert` defaults to `variant="tonal"`), not against plain white.
- `focus` is near-black in light mode and cyan in dark mode. The comments say main.css adds a surface-coloured halo to the ring.
- Changing a colour key in `light` without mirroring it in `dark` fails the type check, because of the `satisfies` constraint.
- Breakpoints are not defined here. They live with the display config.
