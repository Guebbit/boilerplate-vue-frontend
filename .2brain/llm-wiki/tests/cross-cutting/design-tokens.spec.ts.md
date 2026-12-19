---
source: tests/cross-cutting/design-tokens.spec.ts
source_sha256: c354d7dcae5b6ded6b7fa929acefdd00caf5714419fa011e1efcb36a037f5490
context_sha256: 746d5dffa8389e822fe60c81564816029816771b4ff2a9867a249985ab929de3
generated_at: 2026-12-19T06:26:22.510397+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/design-tokens.spec.ts

## Purpose
A Vitest spec that checks the stylesheets, Vuetify and the theme use the same design tokens. It covers what the AST-based `local/theme-token` lint can't read: `src/styles/main.css`, every `<style>` block (parsed with PostCSS), the boot files, and Vuetify's own generated colours. It also checks WCAG contrast for secondary text.

## Key elements
- **`parsed`**: every CSS source from `cssSources()`, parsed with `postcss.parse`. `parsed[0]` is assumed to be `main.css`.
- **`declarations()`**: flattens all parsed roots into `{ file, decl }` pairs.
- **`holdsColorLiteral`**: flags a declaration value if `isColorLiteral(value)` is true. It also flags a bare CSS named colour, but only when the property name matches `COLOR_PROPERTY` (color, background, border, outline, fill, stroke, shadow, caret, accent).
- **Stylesheet suite** (`design tokens, the stylesheet half`), which checks that:
  - the CSS is non-vacuous (at least 2 sources and more than 20 declarations);
  - no colour literal appears outside `@theme`;
  - every `var(--v-theme-X)` names a colour in `themeColorNames()`;
  - `light` and `dark` define the same colour keys;
  - `--color-*` aliases in `@theme inline` point at defined theme colours (more than 10 of them);
  - every `min-width` and `max-width` media query uses a breakpoint declared as `--breakpoint-*` in `main.css`, with at least 4 declared. A `max-width` just under a breakpoint, such as 599.98 for 600, is accepted through rounding;
  - `createVuetify` with `light`, `dark` and `variations` produces colour names equal to `themeColorNames()` in both themes;
  - `variations.lighten` and `variations.darken` are both 2, which mirrors the `1 | 2` levels in `src/ui/types.ts`.
- **`themeValues()` and `hexColorsIn()`**: collect the theme's lower-cased colour values, and extract hex colours from text.
- **Boot surfaces suite**, which checks that:
  - `index.html`, `public/favicon/site.webmanifest` and `public/favicon/browserconfig.xml` contain only theme hex colours, and at least one each;
  - `index.html` has `theme-color` meta tags for light and dark, with `prefers-color-scheme` media, whose content equals each theme's `surface` colour;
  - the splash CSS in `index.html` uses each theme's `on-background` as text colour and `background` as background.
- **`luminance`, `over`, `contrast`**: WCAG relative luminance, alpha compositing of one `#rrggbb` colour over another, and contrast ratio.
- **Secondary text suite**: for each theme, each of `surface`, `background` and `surface-variant`, and each of `on-surface` and `error`, it composites the ink at `variables['medium-emphasis-opacity']` over the surface. The result must have a contrast of at least 4.5 (AA).

## Relationships
- `scripts/css-sources.ts`: supplies `cssSources()` (the CSS to parse), `insideTheme()` (whether a node sits in an `@theme` block) and `readRoot()` (reads boot files from the repo root).
- `scripts/design-policy.ts`: supplies `isColorLiteral`, `themeColorNames` and `CSS_NAMED_COLORS`. The spec checks that the names `themeColorNames()` derives match what Vuetify computes, so a Vuetify upgrade that renames a generated colour fails here and not as a false lint finding.
- `src/ui/vuetify/theme.ts`: supplies `light`, `dark` and `variations`, the source of truth for all colour comparisons.
- `tests/unit/scripts/ci/known-until.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are graph neighbours. This file doesn't reference them directly.

## Notes
- The breakpoint test reads declared breakpoints only from `parsed[0]`, so it depends on `main.css` being the first source.
- Colour-name detection only runs for colour-like properties, to avoid false positives on ordinary words in other values.
- The `it.each` titles for the contrast cases use `%#` (the case index), so the titles don't name the surface or ink.
