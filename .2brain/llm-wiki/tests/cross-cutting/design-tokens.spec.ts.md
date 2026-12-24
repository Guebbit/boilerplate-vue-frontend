---
source: tests/cross-cutting/design-tokens.spec.ts
source_sha256: c354d7dcae5b6ded6b7fa929acefdd00caf5714419fa011e1efcb36a037f5490
context_sha256: 318b72b3263f09a0268a29e33373f45ac31eb45d4814f143a684e4c561144af6
generated_at: 2026-12-24T23:23:09.854249+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/design-tokens.spec.ts

## Purpose
A Vitest suite that checks the stylesheet and boot-surface side of the design lint. It verifies that the colours and breakpoints used in CSS match the Vuetify theme. It also checks that the colour names derived by `scripts/design-policy.ts` match the names Vuetify generates. It covers what the AST-based `local/theme-token` lint cannot read: `src/styles/main.css`, every `<style>` block (parsed with PostCSS), and Vuetify itself.

## Key elements
- **`parsed`**: every source from `cssSources()`, parsed with `postcss.parse`.
- **`declarations()`**: flattens all parsed roots into `{ file, decl }` pairs.
- **`COLOR_PROPERTY` and `holdsColorLiteral`**: flag a declaration whose value is a colour literal. Bare colour names such as `red` count only on colour-like properties (color, background, border, and so on).
- **`describe('design tokens, the stylesheet half')`**:
  - A sanity check that some CSS is actually read.
  - No colour literal outside `@theme`.
  - Every `var(--v-theme-X)` names a colour the theme defines.
  - The light and dark themes declare the same colour keys.
  - Every `--color-*` alias in `@theme inline` points at a defined colour.
  - Every `min-width` or `max-width` media query uses a `--breakpoint-*` declared in `main.css`. The first parsed source is assumed to be `main.css`, and a rounded value is accepted for queries like 599.98.
  - `themeColorNames()` equals the colour keys of `createVuetify(...).theme.computedThemes` in both themes.
  - `variations.lighten` and `variations.darken` are both 2, matching the `1 | 2` levels written in `ThemeColor` in `src/ui/types.ts`.
- **`themeValues()` and `hexColorsIn()`**: collect the theme's colour values and the hex colours found in a text.
- **`describe('design tokens, the boot surfaces')`**:
  - `index.html`, `public/favicon/site.webmanifest` and `public/favicon/browserconfig.xml` use only hex colours the theme has.
  - The light and dark `<meta name="theme-color">` tags equal each theme's `surface` colour.
  - The splash's inline CSS uses each theme's `on-background` and `background` colours.
- **`luminance`, `over`, `contrast`**: WCAG relative luminance, alpha compositing, and contrast ratio helpers.
- **`describe('design tokens, secondary text')`**: for light and dark, across the `surface`, `background` and `surface-variant` backgrounds, composites `on-surface` and `error` at `medium-emphasis-opacity` over the background. It requires a contrast ratio of at least 4.5 (AA).

## Relationships
- `scripts/css-sources.ts`: supplies `cssSources`, `insideTheme` and `readRoot`, which locate the CSS sources, detect `@theme` blocks, and read boot files from the repo root.
- `scripts/design-policy.ts`: supplies `isColorLiteral`, `themeColorNames` and `CSS_NAMED_COLORS`. The Vuetify-derived-names test checks that `themeColorNames()` matches what Vuetify generates.
- `src/ui/vuetify/theme.ts`: supplies `light`, `dark` and `variations`, the source of truth for colours, variables and variation steps.
- `scripts/audit/ui-guidelines/register.yaml`, `tests/unit/scripts/ci/known-until.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts`: graph neighbours with no direct import or reference in this file.

## Notes
- `parsed[0]` is treated as `main.css` when collecting breakpoints, so the ordering from `cssSources()` matters.
- The "reads some CSS at all" test guards against vacuous passes. Other tests assert minimum counts, such as more than 10 aliases and at least 4 breakpoints.
- A failing Vuetify-names test after an upgrade signals that Vuetify added or renamed a generated colour. This is the intended failure point, rather than a false lint finding.
