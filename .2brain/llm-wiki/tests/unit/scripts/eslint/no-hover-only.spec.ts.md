---
source: tests/unit/scripts/eslint/no-hover-only.spec.ts
source_sha256: e17fd54e1d9b5d696ae547dd62635825812c2f2a7faa48fa90a45bacbf0536c2
context_sha256: 87d73f333de78d832bea40cf29f25fce67573d3822b00a09de9de5bc8370613d
generated_at: 2026-12-14T09:21:25.163839+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/no-hover-only.spec.ts

## Purpose
Vitest unit tests for the custom ESLint rule `noHoverOnly`. The rule flags interactions that a phone or keyboard user cannot reach: hover with no tap, menus that open only on hover, gesture-only controls, and native tooltips on clipped text. The spec checks both the accepted and rejected Vue template patterns.

## Key elements
- **Runner wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals and RuleTester looks for them on these statics.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser`. It uses `@typescript-eslint/parser` for script blocks (`ecmaVersion: 'latest'`, `sourceType: 'module'`), so `.vue` templates are parsed.
- **`tester.run('no-hover-only', noHoverOnly as never, …)`**: runs the rule against the cases below. Every case supplies a `.vue` filename so the Vue parser is used. The rule is cast with `as never`.
- **Valid cases**:
  - `@mouseenter` paired with `@click`.
  - `@click` alone.
  - `v-menu` with both `open-on-hover` and `open-on-click`.
  - A bare `v-menu`.
  - `draggable="false"` and `:draggable="false"`.
  - `title` on text with a non-clipping class (`text-sm`).
- **Invalid cases**, by `messageId`:
  - `hoverHandler`: `@mouseenter` or `@pointerover` without a click.
  - `openOnHover`: `v-menu open-on-hover` alone.
  - `gestureOnly`: `@contextmenu.prevent`, `v-touch`, and `draggable="true"` with `@drop`. The last one reports two errors.
  - `hoverTitle`: `title` or `:title` on an element with a clipping class (`line-clamp-1`, `truncate`).

## Relationships
- Imports `noHoverOnly` from `scripts/eslint/no-hover-only.ts`, the rule under test. The `messageId`s asserted here (`hoverHandler`, `openOnHover`, `gestureOnly`, `hoverTitle`) must match the ones defined there.

## Notes
- Only Vue templates are tested. There are no plain `.ts` or `.js` cases.
- The test names the clipping classes `line-clamp-*` and `truncate`. A title on `text-sm` is treated as acceptable, since the text is shown in full.
