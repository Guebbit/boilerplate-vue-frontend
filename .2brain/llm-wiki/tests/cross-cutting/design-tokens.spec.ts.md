---
source: tests/cross-cutting/design-tokens.spec.ts
source_sha256: c354d7dcae5b6ded6b7fa929acefdd00caf5714419fa011e1efcb36a037f5490
context_sha256: 5ff48bf2cf287416654e4d44ac756098bc085546eaacde398972d8af3d687a72
generated_at: 2026-12-14T11:37:17.109481+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/design-tokens.spec.ts

## Purpose
The stylesheet half of the design lint, run as a Vitest spec. It checks that the colours the CSS uses are the colours the Vuetify theme defines, and that the names the lint derives match the names Vuetify generates. It covers what the AST lint rule `local/theme-token` can't read: `src/styles/main.css`, every `<style>` block (parsed with PostCSS), the boot surfaces, and Vuetify itself.

## Key elements
- **`parsed` / `declarations()`**: every CSS source from `cssSources()`, parsed with PostCSS, and a flat list of `{ file, decl }` for all declarations.
- **`holdsColorLiteral`**: true if a value is a colour literal (`isColorLiteral`). It also flags bare CSS named colours (`CSS_NAMED_COLORS`), but only on properties matching `COLOR_PROPERTY` (color, background, border, outline, fill, stroke, shadow, caret, accent).
- **Describe "the stylesheet half"**:
  - Sanity check: at least 2 sources and more than 20 declarations, so the suite isn't vacuous.
  - No colour literal in a declaration outside `@theme`.
  - Every `var(--v-theme-X)` names a colour in `themeColorNames()`.
  - `light` and `dark` declare the same colour keys.
  - `--color-*` aliases in `@theme inline` point only at defined theme colours, and at least 10 such aliases must exist.
  - Width media queries use only breakpoints declared as `--breakpoint-*` in the first parsed source (`main.css`). A `max-width` just under a breakpoint (599.98) is accepted via rounding.
  - A real `createVuetify` instance, with `variations` and both themes, computes exactly the colour names `themeColorNames()` returns.
  - `variations.lighten` and `variations.darken` are both `2`, matching the `1 | 2` levels spelled out in `ThemeColor` in `src/ui/types.ts`.
- **Describe "the boot surfaces"**:
  - `index.html`, `public/favicon/site.webmanifest` and `public/favicon/browserconfig.xml` contain at least one hex colour, and every hex colour is a value in either theme (`themeValues`, `hexColorsIn`).
  - `index.html` has `theme-color` meta tags for `prefers-color-scheme` light and dark. Their content equals each theme's `surface`.
  - The splash styles use each theme's `background` and `on-background`.
- **Describe "secondary text"**: the helpers `luminance`, `over` (alpha compositing) and `contrast` implement WCAG maths. For light and dark, across the `surface`, `background` and `surface-variant` backgrounds, text in `on-surface` and `error` at `medium-emphasis-opacity` must reach a contrast ratio of at least 4.5 (AA).

## Relationships
- **`scripts/css-sources.ts`**: supplies `cssSources()` (the CSS to parse), `insideTheme()` (whether a node is within `@theme`) and `readRoot()` (reads the boot files from the repo root).
- **`scripts/design-policy.ts`**: supplies `isColorLiteral`, `themeColorNames` (the derived colour-name set) and `CSS_NAMED_COLORS`. The Vuetify test checks that `themeColorNames()` agrees with what Vuetify computes.
- **`src/ui/vuetify/theme.ts`**: the source of truth. `light`, `dark` and `variations` are used for the Vuetify instance and every colour comparison, and for the contrast calculations through `colors` and `variables['medium-emphasis-opacity']`.

## Notes
- The media-query test reads breakpoints from `parsed[0]`, so it assumes `main.css` is the first source returned by `cssSources()`.
- Contrast is only computed for `#rrggbb` values, because the helpers slice fixed hex positions.
- The Vuetify test is meant to fail on a Vuetify upgrade that adds or renames a generated colour. This avoids false lint findings later.
