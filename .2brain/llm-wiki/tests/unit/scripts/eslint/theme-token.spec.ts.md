---
source: tests/unit/scripts/eslint/theme-token.spec.ts
source_sha256: eedfd3c96de156b46fb4bb531ad18268a415e1f171f5b26b5d7f069e39f8392d
context_sha256: ad1ab37016d499396246985691f4405e7f1cd8b9710914ce79fc29893fe9bf1c
generated_at: 2026-12-14T12:38:31.496945+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/theme-token.spec.ts

## Purpose
Vitest unit tests for the custom ESLint rule `themeToken`, which reports colours that are not named theme colours. It runs the rule through ESLint's `RuleTester` under two parsers: the TypeScript parser for `.ts` sources, and `vue-eslint-parser` for `.vue` sources, which is what exposes the template to the rule.

## Key elements
- **`RuleTester.describe` / `RuleTester.it`**: set to vitest's `describe` and `it`, because RuleTester looks for its runner on these statics and vitest has no globals.
- **`scriptTester`**: a `RuleTester` using `@typescript-eslint/parser` (latest ECMAScript, module source type).
- **`templateTester`**: a `RuleTester` using `vue-eslint-parser`, with `@typescript-eslint/parser` for the script block.
- **Suite `theme-token (script)`**:
  - Valid: theme names (`primary`, `transparent`), `rgb(var(--v-theme-…))` forms including `-darken-1` and `/ alpha` variants, and a template literal with an interpolated theme name. Also `#main-content` (a hash link) and prose like `'the red button'`.
  - Invalid:
    - `colorLiteral`: hex (`#ff9800`, `#fff`), `rgb(255 0 0)`, `hsl(...)`, the named colour `rebeccapurple`, and a template literal containing `#fff`.
    - `unknownThemeVariable`: `rgb(var(--v-theme-brand))`.
- **Suite `theme-token (template)`** (all cases pass a `.vue` filename so the Vue parser handles them):
  - Valid:
    - `color="primary"`, `primary-darken-1` and `on-primary` on Vuetify components.
    - Ternaries of known theme colours in a bound `:color`.
    - A bound call expression such as `statusColor(...)`.
    - A string argument inside a call, which is treated as text rather than the colour.
    - A `color` prop on a non-Vuetify component (`<my-swatch color="brand">`).
  - Invalid:
    - `colorLiteral`: `color="grey"`, an inline `style="color: #ff9800"`, `bg-color="#fafafa"`, and a hex literal in a `<script setup>` block of a `.vue` source.
    - `unknownThemeColor`: `color="brand"` on `v-btn`, and `'default'` in a ternary.
    - `unknownThemeVariable`: `rgb(var(--v-theme-brand))` inside a bound `:style` object.

## Relationships
- Imports `themeToken` from `scripts/eslint/theme-token.ts` and passes it to both testers, cast `as never`. The message IDs asserted are `colorLiteral`, `unknownThemeColor` and `unknownThemeVariable`.

## Notes
- `unknownThemeColor` appears only in template tests, which cover Vuetify colour props. The script suite only asserts `colorLiteral` and `unknownThemeVariable`.
- Whether a colour prop is checked depends on the component. The same `color="brand"` is an error on `v-btn` but valid on `my-swatch`.
