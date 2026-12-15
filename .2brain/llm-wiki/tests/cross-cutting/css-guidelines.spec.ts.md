---
source: tests/cross-cutting/css-guidelines.spec.ts
generated_at: 2026-12-14T11:36:40.224965+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/css-guidelines.spec.ts

## Purpose
A Vitest spec that enforces the CSS half of the project's UI guidelines (sources: Vercel Web Interface Guidelines WIG:32, 33, 53, 54, 55, 69, 105, 120). It reads the CSS the app ships (`main.css`, every SFC `<style>` block, the splash in `index.html`) plus Vuetify's own CSS. Each rule is a function over CSS text. Each is tested twice: on a planted violation (it fires) and on the real files (nothing fires). Nothing is frozen, because today's CSS has no hits. A real exception goes in a reasoned allow-list in this file, never into a weaker rule. The register of all checks is `scripts/audit/ui-guidelines/register.yaml`, and the design notes are in `docs/understand/design-system.md`.

## Key elements
- `LAYOUT_PROPERTY`: regex for properties that move or repaint other boxes when animated (width/height, inset, top/right/bottom/left, margin, padding, font-size, line-height, min/max sizes).
- `Finding`: `{ rule, detail }`.
- `transitionedProperties(value)`: extracts property names from a `transition` or `transition-property` value. It drops durations, curves and `none`.
- `usesBareFocus(selector)`: uses `postcss-selector-parser` to detect a plain `:focus` pseudo. `:focus-visible` and `:focus-within` don't count.
- `findingsIn(css)`: parses with PostCSS and returns rule-named findings:
  - `transition-all`
  - `layout-transition`
  - `layout-keyframe`
  - `outline-none`: raised only when no `:focus-visible` rule draws a non-`none`/`0` outline, box-shadow or border.
  - `bare-focus`
- `shipped`: `[...cssSources(), ...documentCssSources()]`.
- `scriptFiles()`: recursively lists `.ts` and `.vue` files under `src/`, excluding `tests` folders and spec files (names ending in `.spec.ts`).
- `SCRIPT_ANIMATION` and `animatesUnguarded(text)`: detect `.animate(` or `requestAnimationFrame(` in a file that never mentions `prefers-reduced-motion`.
- `SCRIPT_ANIMATION_ALLOWED`: the reasoned exceptions list for script animation. It is empty today.
- Test groups:
  - **Planted violations**: each rule fires on bad input and stays quiet on good input.
  - **Shipped CSS**: no findings, plus a canary that the scan reads more than one source and includes `MAIN_CSS`. It also checks that the global reduced-motion block in `main.css` sets `transition-duration` and `animation-duration` to `0.01ms !important`. Script-animation files must be guarded or listed, and the allow-list must have no stale entries.
  - **Baseline**:
    - `main.css` headings (`:is(h1…h6)`) use `text-wrap-style: balance`.
    - Vuetify's `html` rule clears `-webkit-tap-highlight-color` to `rgba(0, 0, 0, 0)`, read from `node_modules/vuetify/lib/styles/main.css`.
    - A further test on the browser colour scheme through the Vuetify theme. The visible content cuts off before it.

## Relationships
- `scripts/css-sources.ts`: supplies `ROOT`, `MAIN_CSS`, `cssSources`, `documentCssSources` and `readRoot`. These define which CSS is scanned and how files are read.
- `src/ui/vuetify/index.ts`: the default export (`vuetify`) is imported for the colour-scheme baseline check, which declares the browser colour scheme through the Vuetify theme for light and dark.
- `scripts/lighthouse/evaluate.ts`: no interaction is visible in the shown portion of the file.

## Notes
- The planted-violation cases are what prove a rule can fire. The shipped-CSS case alone would also pass if a rule were broken.
- The "reads some CSS at all" canary guards against an empty scan passing everything.
- `outline-none` is a per-source check. A `:focus-visible` replacement must exist within the same CSS text, and a `:focus-visible` rule that only removes the ring doesn't count.
