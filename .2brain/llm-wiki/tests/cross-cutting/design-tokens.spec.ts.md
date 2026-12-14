---
source: tests/cross-cutting/design-tokens.spec.ts
source_sha256: c354d7dcae5b6ded6b7fa929acefdd00caf5714419fa011e1efcb36a037f5490
context_sha256: 5ff48bf2cf287416654e4d44ac756098bc085546eaacde398972d8af3d687a72
generated_at: 2026-12-14T08:38:58.607114+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/design-tokens.spec.ts

## Purpose
A Vitest suite that checks the stylesheets and boot files agree with the Vuetify theme. It covers what the `local/theme-token` lint rule can't read: `src/styles/main.css`, every `<style>` block (parsed with PostCSS), and Vuetify's own generated output. It also checks that the colour names the design lint derives match the names Vuetify generates, so a Vuetify upgrade fails here rather than as a false lint finding.

## Key elements
- **`parsed`**: every CSS source from `cssSources()`, parsed to a PostCSS root. `parsed[0]` is treated as `main.css`.
- **`declarations()`**: flattens every declaration with its file.
- **`holdsColorLiteral`**: flags a value if `isColorLiteral` matches it. For colour-like properties (`color|background|border|outline|fill|stroke|shadow|caret|accent`), it also flags bare named colours from `CSS_NAMED_COLORS`.
- **Suite "the stylesheet half"**:
  - Sanity check that some CSS was read.
  - No colour literals outside `@theme`.
  - Every `var(--v-theme-X)` names a colour the theme defines.
  - Light and dark declare the same colour keys.
  - `@theme inline` `--color-*` aliases point at defined colours.
  - Width media queries use only breakpoints declared as `--breakpoint-*` in `main.css`.
  - `createVuetify` computed colours in both themes equal `themeColorNames()`.
  - `variations.lighten` and `variations.darken` are both `2`, matching `ThemeColor` in `src/ui/types.ts`.
- **Suite "the boot surfaces"**:
  - `index.html`, `site.webmanifest` and `browserconfig.xml` contain only hex colours that exist in a theme.
  - `index.html` has `theme-color` meta tags for light and dark, equal to each theme's `surface`.
  - The splash `color:` and `background:` match each theme's `on-background` and `background`.
- **Suite "secondary text"**:
  - Helpers `luminance`, `over` (alpha compositing) and `contrast` implement WCAG maths.
  - For each theme, for each of `surface`, `background` and `surface-variant`, and for each of `on-surface` and `error`, medium-emphasis text (at `variables['medium-emphasis-opacity']`) must reach contrast ≥ 4.5.

## Relationships
- `scripts/css-sources.ts`: supplies `cssSources()` (the CSS inputs), `insideTheme()` (whether a node is under `@theme`) and `readRoot()` (reads boot files).
- `scripts/design-policy.ts`: supplies `isColorLiteral`, `themeColorNames` and `CSS_NAMED_COLORS`. The suite checks that `themeColorNames()` matches Vuetify's computed colours.
- `src/ui/vuetify/theme.ts`: supplies the `light`, `dark` and `variations` objects. They are the source of truth that the CSS, boot files and `createVuetify` are checked against.

## Notes
- The media-query check accepts a rounded value, because a `max-width` query sits just under its breakpoint (599.98 for 600).
- The breakpoint test relies on `main.css` being the first entry of `cssSources()`.
- The boot-file hex regex lowercases matches. Theme values are lowercased for comparison, but the address-bar and splash tests compare exact strings.
- The contrast test only handles `#rrggbb` colours.
