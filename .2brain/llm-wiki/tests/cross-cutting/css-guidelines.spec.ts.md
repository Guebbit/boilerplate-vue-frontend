---
source: tests/cross-cutting/css-guidelines.spec.ts
source_sha256: 752e2ac800cb8a09bc70cfb642f7de2b6d1e92df1c7425d9e2fb49c695654a88
context_sha256: 97a817ffdc2db3e586f62413a5d270a5efce5ae9d023aa8035eb3215939a1c2e
generated_at: 2026-12-24T23:23:00.188363+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/css-guidelines.spec.ts

## Purpose
The CSS half of the UI guidelines, expressed as a Vitest spec. Each rule is a function over CSS text. It is proved twice: on a planted violation (the rule fires) and on the CSS the app actually ships (nothing fires). The sources are `main.css`, every SFC `<style>` block, the splash CSS in `index.html`, and Vuetify's own CSS. Nothing is frozen at a baseline. A real exception goes in a reasoned allow-list in this file, never into a weaker rule. The rules come from Vercel Web Interface Guidelines items WIG:32, 33, 53, 54, 55, 69, 105 and 120. The check register lives in `scripts/audit/ui-guidelines/register.yaml`, and the design doc is `docs/understand/design-system.md`.

## Key elements
- `LAYOUT_PROPERTY`: regex of properties that move or repaint other boxes (width/height, inset, margin, padding, font-size, line-height, min/max sizes). It is used to flag layout transitions and keyframes.
- `Finding`: `{ rule, detail }`, the result of a violation.
- `transitionedProperties(value)`: extracts the property names from a `transition` or `transition-property` value, dropping durations, curves and `none`.
- `usesBareFocus(selector)`: uses `postcss-selector-parser` to detect a plain `:focus` pseudo. `:focus-visible` and `:focus-within` are allowed.
- `findingsIn(css)`: parses with PostCSS and returns findings for these rules:
  - `transition-all`
  - `layout-transition`
  - `layout-keyframe`
  - `outline-none`: `outline: none/0`, `outline-style: none` or `outline-width: 0`. It is allowed only if some `:focus-visible` rule draws a non-`none`/`0` outline, box-shadow or border.
  - `bare-focus`
- `shipped`: `cssSources()` plus `documentCssSources()`.
- `scriptFiles()`: lists `.ts` and `.vue` files under `src/`, excluding `tests` folders and spec files (names ending in `.spec.ts`).
- `SCRIPT_ANIMATION` and `animatesUnguarded(text)`: flag `.animate(` or `requestAnimationFrame(` in a file that never mentions `prefers-reduced-motion`.
- `SCRIPT_ANIMATION_ALLOWED`: a `Record<file, reason>` allow-list. It is empty today.

The test groups are:
- **Planted violations**: the rules fire on planted violations and stay quiet on clean CSS.
- **Shipped CSS**:
  - It has no findings.
  - It is not empty. The canary requires more than one source, including `MAIN_CSS`.
  - `main.css` keeps a global `prefers-reduced-motion` block with `transition-duration` and `animation-duration` of `0.01ms !important`.
  - No unguarded script animation exists.
  - The allow-list has no stale entries.
- **Baseline**:
  - `main.css` heading rule `:is(h1…h6)` sets the `text-wrap-style: balance` longhand.
  - Vuetify's `html` rule in `node_modules/vuetify/lib/styles/main.css` sets `-webkit-tap-highlight-color: rgba(0, 0, 0, 0)`.
  - A test about declaring the browser colour scheme through the Vuetify theme, for light and dark. Its body is cut off in the source I was given.

## Relationships
- `scripts/css-sources.ts`: supplies `ROOT`, `MAIN_CSS`, `cssSources`, `documentCssSources` and `readRoot`. These define what CSS is scanned and where files are read from.
- `src/ui/vuetify/index.ts`: the default `vuetify` import, used by the colour-scheme baseline test.
- `scripts/audit/ui-guidelines/register.yaml`: the register of every guideline check. It is referenced in the header and not imported.
- `scripts/lighthouse/evaluate.ts`: no interaction is visible in the shown portion of the file.

## Notes
- The spec asserts that today's CSS has no hit of any rule. Fix the CSS or add a reasoned allow-list entry; don't loosen a rule.
- The reduced-motion block regex in `main.css` is strict: `@media (prefers-reduced-motion: reduce)` followed by a block with no nested `@`.
- The `outline-none` check is per CSS source. A `:focus-visible` rule that only removes the ring (`none`/`0`) does not count as a replacement.
