---
source: scripts/eslint/theme-token.ts
source_sha256: 6057b60833e6f48286aebad1d1e936ff021b2622e6401a3963d8593b75b5fb6f
context_sha256: e7cb18bf4e078d4faf72520fcab79595fbf5a327608680c25eaa64d7d4ef2c85
generated_at: 2026-12-14T07:53:44.197488+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/theme-token.ts

## Purpose
Defines the `local/theme-token` ESLint rule: every colour in source must be a named theme colour, or it is reported. It works on the AST, so findings land on the exact line in the editor and comments are never mistaken for strings. The valid colour names come from `scripts/design-policy.ts`, which derives them from the theme the app runs on.

## Key elements
- `themeToken`: the rule, built with `ESLintUtils.RuleCreator`. It is named `theme-token`, takes no options, and its docs link is `docs/build/design-lint.md#<name>`. It has three message ids:
  - `colorLiteral`: a hex, `rgb(`/`hsl(`/`lab(` etc. without `var(`, or a CSS colour name, in a string, template-literal quasi or static attribute. The message says such literals belong only in `src/ui/vuetify/theme.ts`.
  - `unknownThemeVariable`: a `--v-theme-<name>` whose name the theme does not define.
  - `unknownThemeColor`: a colour prop on a `v-*` component whose value is not a theme colour.
- `THEME_VARIABLE`: regex `--v-theme-([\da-z-]*)` used to extract theme variable names.
- `checkText(loc, text, openEnded)`: runs the literal check and the theme-variable check on one piece of text.
- `scriptVisitor`: visits `Literal` (string values) and `TemplateElement` nodes.
- `templateVisitor`: extends `scriptVisitor` with a `VAttribute` handler. It checks static attribute values as text and runs `checkColorProp` on every attribute.
- `checkColorProp`: applies only to attributes named in `DESIGN_POLICY.colorProps` on elements whose name starts with `v-`. Static values are checked directly. For `:color` bindings it checks the literals from `choiceLiterals`.
- `choiceLiterals`: collects the string literals an expression can evaluate to: the literal itself, both branches of a conditional, and both sides of a logical expression. It does not walk call arguments, since `t('x')` returns text.
- `attributeName`: returns `color` for both `color=` and `:color=`. For directives it returns a name only for `v-bind`.
- `TemplateNode` / `TemplateAttribute`: minimal local types for the `vue-eslint-parser` nodes the visitor reads.

## Relationships
- Imports `DESIGN_POLICY`, `isColorLiteral` and `themeColorNames` from `scripts/design-policy.ts`. These supply the colour-prop list, the literal detection and the set of valid theme colour names.
- `scripts/eslint/index.ts` is a graph neighbour. This file exports `themeToken` for it to consume, presumably to register the rule as `local/theme-token`.
- `tests/unit/scripts/eslint/theme-token.spec.ts` tests this rule.

## Notes
- For `.vue` files the rule uses `parserServices.defineTemplateBodyVisitor` when it is present, so the template and script are both checked. Otherwise it returns only `scriptVisitor`.
- A quasi that an expression continues does not report a trailing `--v-theme-<name>` match. That match may be an incomplete name, so `` `--v-theme-${x}` `` is not flagged. Empty names are skipped as well.
- In `checkColorProp`, a choice that is empty, a known theme colour or itself a colour literal is not reported as `unknownThemeColor`. Literals are left to the `colorLiteral` check, which runs on the same expression nodes through the shared script visitor.
- Colour props are only checked on elements whose tag starts with `v-`.
