---
source: tests/cross-cutting/css-guidelines.spec.ts
source_sha256: 752e2ac800cb8a09bc70cfb642f7de2b6d1e92df1c7425d9e2fb49c695654a88
context_sha256: 3b708707b4e086a7757e95c99d085ae4ab8867370e21f81d535c0ff1609abc09
generated_at: 2026-12-14T08:38:35.670691+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/css-guidelines.spec.ts

## Purpose
A Vitest suite that enforces the CSS half of the UI guidelines (Vercel Web Interface Guidelines items WIG:32, 33, 53, 54, 55, 69, 105, 120). Each rule is a function over CSS text and is proved twice: it fires on a planted violation, and it finds nothing in the CSS the app actually ships (`main.css`, every SFC `<style>` block, the `index.html` splash) plus Vuetify's own CSS. Nothing is frozen: a real exception goes into a reasoned allow-list in this file, never a weaker rule. The register of all checks lives in `scripts/audit/ui-guidelines/register.yaml`, and the design notes in `docs/understand/design-system.md`.

## Key elements
- `findingsIn(css)`: parses with `postcss` and returns `{ rule, detail }` findings. Rules:
  - `transition-all`: `transition` or `transition-property` naming `all`.
  - `layout-transition`: a layout property in a transition.
  - `layout-keyframe`: a layout property inside `@keyframes`.
  - `outline-none`: `outline: none/0`, `outline-style: none` or `outline-width: 0`, unless some `:focus-visible` rule draws a real replacement (`outline`, `box-shadow` or `border` that is not `none`/`0`).
  - `bare-focus`: a selector using plain `:focus`.
- `LAYOUT_PROPERTY`: regex of properties treated as layout, not paint (width, height, inset, top/right/bottom/left, margin, padding, font-size, line-height, min/max sizes).
- `transitionedProperties(value)`: extracts the property names from a `transition` value, dropping duration, curve and delay.
- `usesBareFocus(selector)`: uses `postcss-selector-parser` to detect `:focus` but not `:focus-visible` or `:focus-within`.
- `shipped`: `[...cssSources(), ...documentCssSources()]`, the files scanned.
- `scriptFiles()`: recursively lists `.ts` and `.vue` files under `src/`, skipping `tests` folders and test spec files.
- `animatesUnguarded(text)`: true when the source uses `.animate(` or `requestAnimationFrame(` and never mentions `prefers-reduced-motion`.
- `SCRIPT_ANIMATION_ALLOWED`: reasoned allow-list of files that animate from script. It is empty today.
- Test groups:
  - "the rules fire on a planted violation": positive and negative cases for each rule.
  - "the CSS the app ships": no findings in shipped CSS, a canary that the scan is non-empty and includes `MAIN_CSS`, the global reduced-motion block in `main.css`, script animation is guarded or listed, and the allow-list has no stale entries.
  - "the baseline": `main.css` balances headings with `text-wrap-style: balance`, Vuetify's `html` rule clears `-webkit-tap-highlight-color`, and the browser colour scheme is declared through the Vuetify theme. The last check is cut off in the source shown here.

## Relationships
- `scripts/css-sources.ts`: provides `ROOT`, `MAIN_CSS`, `cssSources`, `documentCssSources` and `readRoot`. They supply the CSS text to scan, with its file name, and the file paths.
- `src/ui/vuetify/index.ts`: the default export (the Vuetify instance) is imported for the baseline check that the colour scheme is declared through the Vuetify theme.
- `scripts/lighthouse/evaluate.ts`: no direct interaction is visible in the shown part of the file.

## Notes
- The global reduced-motion check matches `@media (prefers-reduced-motion: reduce)` blocks in `main.css` by regex. It requires `transition-duration: 0.01ms !important` and `animation-duration: 0.01ms !important`. This kill switch cannot reach script-driven animation, hence the separate `animatesUnguarded` rule.
- The tap-highlight check reads `node_modules/vuetify/lib/styles/main.css` directly, so it depends on Vuetify's installed CSS layout.
- The "reads some CSS at all" canary guards against an empty scan passing every rule.
