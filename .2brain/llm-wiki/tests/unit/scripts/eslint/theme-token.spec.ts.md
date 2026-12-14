---
source: tests/unit/scripts/eslint/theme-token.spec.ts
source_sha256: eedfd3c96de156b46fb4bb531ad18268a415e1f171f5b26b5d7f069e39f8392d
context_sha256: ad1ab37016d499396246985691f4405e7f1cd8b9710914ce79fc29893fe9bf1c
generated_at: 2026-12-14T09:22:21.885308+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/theme-token.spec.ts

## Purpose
Vitest unit tests for the `themeToken` ESLint rule (`scripts/eslint/theme-token.ts`), which reports colours that are not named theme colours. The rule is exercised through ESLint's `RuleTester`, with one suite per parser: `.ts` sources via the TypeScript parser, and `.vue` sources via `vue-eslint-parser`, which is what exposes the template to the rule.

## Key elements
- **`RuleTester.describe` / `RuleTester.it` assignments**: wire `RuleTester` to vitest's `describe`/`it`, because vitest has no globals.
- **`scriptTester`**: a `RuleTester` using `@typescript-eslint/parser` (`ecmaVersion: 'latest'`, `sourceType: 'module'`).
- **`templateTester`**: a `RuleTester` using `vue-eslint-parser`, with `@typescript-eslint/parser` as the inner script parser.
- **`theme-token (script)` suite**:
  - Valid: named theme colours (`primary`, `transparent`), `rgb(var(--v-theme-…))` forms including `-darken-1` and `on-surface-variant / 0.5`, a template literal with an interpolated variable name, a hash link (`#main-content`), and prose containing a colour word (`the red button`).
  - Invalid: hex (`#ff9800`, `#fff`), `rgb(...)`/`hsl(...)` literals, a CSS colour name (`rebeccapurple`), and a colour inside a template literal, all reported as `colorLiteral`. `rgb(var(--v-theme-brand))` is reported as `unknownThemeVariable`.
- **`theme-token (template)` suite** (all cases pass a `.vue` filename so the Vue parser is applied):
  - Valid: static and bound `color` on Vuetify components (`v-btn`, `v-chip`, `v-icon`), including ternaries of named colours, dynamic expressions like `statusColor(...)`, `primary-darken-1`, and `on-primary`. A call's string argument is not treated as the colour, and a `color` prop on a non-Vuetify component (`my-swatch`) is not checked.
  - Invalid: `color="grey"`, inline `style="color: #ff9800"`, `bg-color="#fafafa"`, and a hex literal inside `<script setup>` are `colorLiteral`. `color="brand"` and a ternary branch `'default'` are `unknownThemeColor`. `rgb(var(--v-theme-brand))` in a bound `:style` is `unknownThemeVariable`.

## Relationships
- Imports `themeToken` from `scripts/eslint/theme-token.ts` and passes it to both testers (cast `as never`). It is the only module under test.
- The rule's message IDs asserted here are `colorLiteral`, `unknownThemeVariable`, and `unknownThemeColor`.

## Notes
- The `as never` cast bypasses the type mismatch between the rule and `RuleTester`'s expected rule type.
- Template cases need a `.vue` filename so the Vue parser is applied to the template.
- The valid cases encode the rule's boundaries: hash anchors and prose with colour words are not colours, and `color` props only count on Vuetify components.
