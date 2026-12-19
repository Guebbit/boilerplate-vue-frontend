---
source: tests/cross-cutting/design-tokens.spec.ts
source_sha256: c354d7dcae5b6ded6b7fa929acefdd00caf5714419fa011e1efcb36a037f5490
context_sha256: 746d5dffa8389e822fe60c81564816029816771b4ff2a9867a249985ab929de3
generated_at: 2026-12-19T04:33:57.603412+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/design-tokens.spec.ts

## Purpose
A Vitest suite that checks the stylesheets and boot surfaces against the Vuetify theme. It covers what the `local/theme-token` lint can't read at the AST level: `src/styles/main.css`, every `<style>` block (parsed with PostCSS), and Vuetify's own generated output. It keeps CSS colours, theme colours, and the names the lint derives in agreement.

## Key elements
- **`parsed` / `declarations()`**: every CSS source from `cssSources()`, parsed with PostCSS, and a flat list of `{file, decl}` declarations.
- **`holdsColorLiteral`**: flags a declaration value that is a colour literal. For properties matching `COLOR_PROPERTY` (color, background, border, and so on) it also flags bare CSS named colours.
- **Suite "the stylesheet half"**:
  - Sanity check that some CSS was actually read.
  - No colour literals outside `@theme`.
  - Every `var(--v-theme-X)` names a colour the theme defines.
  - Light and dark declare the same colour keys.
  - `@theme inline` `--color-*` aliases point at defined colours.
  - Every width media query uses a breakpoint declared in `main.css` as `--breakpoint-*`.
  - `themeColorNames()` equals the colour keys of the computed light and dark themes from a real `createVuetify`.
  - `variations.lighten` and `variations.darken` are both 2, matching the `1 | 2` that `ThemeColor` spells out in `src/ui/types.ts`.
- **Suite "the boot surfaces"**:
  - **Hex colours:** `index.html`, `site.webmanifest` and `browserconfig.xml` contain only hex colours the theme has (`themeValues`, `hexColorsIn`).
  - **Address bar:** the `theme-color` meta tags for light and dark equal each theme's `surface`.
  - **Splash:** the splash styles in `index.html` use each theme's `background` and `on-background`.
- **Suite "secondary text"**: `luminance`, `over` and `contrast` implement WCAG maths. For each theme, each of the surfaces `surface`, `background` and `surface-variant`, and each of the inks `on-surface` and `error`, it composites the ink at `medium-emphasis-opacity` over the surface and requires a contrast ratio of at least 4.5 (AA).

## Relationships
- `scripts/css-sources.ts`: supplies `cssSources()` (the CSS to parse), `insideTheme()` (whether a node is inside `@theme`) and `readRoot()` (reads boot files from the repo root).
- `scripts/design-policy.ts`: supplies `isColorLiteral`, `themeColorNames` and `CSS_NAMED_COLORS`. The Vuetify-derived-names test asserts that `themeColorNames()` matches what Vuetify computes.
- `src/ui/vuetify/theme.ts`: supplies `light`, `dark` and `variations`, the source of truth for every colour assertion.
- `tests/unit/scripts/ci/known-until.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are graph neighbours only. The file shows no direct interaction with them.

## Notes
- The breakpoint test reads the declared breakpoints from `parsed[0]`, which it assumes is `main.css`. It requires at least 4 declared. It also accepts a rounded pixel value, so `max-width: 599.98px` passes for a 600 breakpoint.
- A Vuetify upgrade that adds or renames a generated colour fails the derived-names test rather than producing a false lint finding.
- `luminance` and `over` assume `#rrggbb` input, so the contrast test would not handle other colour formats.
