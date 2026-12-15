---
source: scripts/eslint/no-hover-only.ts
source_sha256: 334f3441b0c766007e18617d84caaf4032365c7386cac6fa424a25495362b808
context_sha256: c983d9db7401cb12261676c290dbc9fb57450c56d52ee71ebfc180ab798c24f7
generated_at: 2026-12-14T09:40:53.947875+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/no-hover-only.ts

## Purpose
Defines the custom ESLint rule `local/no-hover-only`, which flags Vue template interactions that cannot be reached on a phone (no hover) or with a keyboard (no gesture). It covers hover handlers, `open-on-hover` menus, gesture-only actions, and native `title` tooltips on truncated text. Hover cues in Tailwind classes are left to the separate `no-restricted-classes` rule.

## Key elements
- `noHoverOnly`: the exported rule, built with `ESLintUtils.RuleCreator`. Its docs URL is `docs/build/design-lint.md#<name>`. It has type `problem`, no options, and four message ids.
- Message ids:
  - `hoverHandler`: a hover event (`mouseenter`, `mouseover`, `pointerenter`, `pointerover`) on an element with no `@click`.
  - `openOnHover`: `open-on-hover` on `v-menu` or `v-list-group` without `open-on-click`.
  - `gestureOnly`: `@contextmenu`, `@dragstart`, `@drag`, `@dragover`, `@drop`, `draggable`, or `v-touch`. The message names the offender through `data.what`.
  - `hoverTitle`: a `title` on an element whose static `class` contains `truncate`, `line-clamp-N`, or `text-ellipsis`.
- `HOVER_EVENTS`, `GESTURE_EVENTS`, `HOVER_MENU_TAGS`, `TRUNCATING_CLASS`: the constants that define what is flagged.
- `directiveName`, `argumentOf`: read an attribute's directive name (`on`, `bind`, `touch`) and its argument. For a static attribute, `argumentOf` returns the attribute name.
- `listensFor`: whether the element has an `@event` listener.
- `setsAttribute`: finds an attribute that is set statically or bound, ignoring a literal `false` (static `"false"` or bound `false`).
- `staticClasses`: the element's static `class` string, or `''`.
- `TemplateAttribute` / `TemplateElement`: minimal local types for `vue-eslint-parser` nodes.
- `create`: defines `checkElement`, which runs all checks on each `VElement`. It is registered through `parserServices.defineTemplateBodyVisitor`.

## Relationships
- `scripts/eslint/index.ts` is a neighbor and is expected to register this rule under the `local/` plugin. That registration is not visible in this file.
- `tests/unit/scripts/eslint/no-hover-only.spec.ts` is the unit test for this rule.
- `tests/unit/infrastructure/observability/store-faro.spec.ts` is listed as a graph neighbor. No direct interaction is visible in this file.

## Notes
- The rule only works on `.vue` templates. If the parser does not provide `defineTemplateBodyVisitor`, `create` returns `{}` and nothing is reported.
- Only the static `class` attribute is checked for truncation. A bound `:class` is ignored.
- `hoverHandler` is skipped when the element has any `@click`. The comment says this differs from the a11y rule, which only asks for `@focus`.
- `open-on-hover` is only checked on `v-menu` and `v-list-group`.
