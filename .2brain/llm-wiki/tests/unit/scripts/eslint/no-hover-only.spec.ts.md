---
source: tests/unit/scripts/eslint/no-hover-only.spec.ts
generated_at: 2026-12-14T12:37:33.244921+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/no-hover-only.spec.ts

## Purpose
Unit tests for the `no-hover-only` ESLint rule. The rule flags interactions that a phone or keyboard cannot reach: hover with no tap, menus that open only on hover, gestures with no control, and native tooltips on clipped text. The spec runs the rule against Vue templates using ESLint's `RuleTester`.

## Key elements
- **`RuleTester` wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser`, using `@typescript-eslint/parser` for script blocks. This makes the `<template>` get parsed. Every case supplies a `.vue` filename so the Vue parser is used (the cases name it `a.vue`, a placeholder rather than a real file).
- **`tester.run('no-hover-only', noHoverOnly as never, …)`**: the valid and invalid cases. `noHoverOnly` is cast to `never` to satisfy the `RuleTester` typings.
- **Valid cases**:
  - A hover handler paired with `@click`.
  - A click-only handler.
  - `v-menu` with both `open-on-hover` and `open-on-click`, and a plain `v-menu`.
  - `draggable="false"` and `:draggable="false"`.
  - A `title` on text with a non-clipping class (`text-sm`).
- **Invalid cases, by `messageId`**:
  - `hoverHandler`: `@mouseenter` or `@pointerover` with no click.
  - `openOnHover`: `v-menu open-on-hover` alone.
  - `gestureOnly`: `@contextmenu.prevent`, `v-touch`, and `draggable="true"` with `@drop`. The last one reports two errors.
  - `hoverTitle`: a static or bound `title` on an element with a clipping class (`line-clamp-1`, `truncate`).

## Relationships
Imports `noHoverOnly` from `scripts/eslint/no-hover-only.ts`, the rule under test. The spec checks its message IDs and its valid and invalid behavior.

## Notes
- A `title` is allowed on text shown in full, since it is a refinement there. It is reported only when the element has a clipping class.
