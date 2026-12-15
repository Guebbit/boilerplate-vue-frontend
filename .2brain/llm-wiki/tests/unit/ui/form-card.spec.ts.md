---
source: tests/unit/ui/form-card.spec.ts
source_sha256: 754de362fea0e30e6bb73ef1f5fc0278ab5009568bdc0cee1b67b82e0138a6e3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:43:38.484792+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/form-card.spec.ts

## Purpose
Unit tests for `FormCard.vue` (`src/ui/organisms/FormCard.vue`), the card that `ProductCreate` and `UserCreate` submit through. They pin the seam between a page and its form. The `<form>` lives inside the card, and `useAppForm` reaches it through `defineExpose`. If that link breaks, errors still display but focus never moves, which leaves screen-reader users submitting into silence. The file also checks the card's layout options.

## Key elements
- `router`: a memory-history router with a single `ProductsList` route (`/:locale/products`). The card mounts under it.
- `BACK_LINK`: default props, a `backTo` route and a `backLabel`.
- `mountCard(props, slots)`: mounts `FormCard` with `submitLabel: 'Save'`, a default slot containing `<input class="field">`, and the `vuetify` and `router` plugins.
- `exposedFormOf(wrapper)`: reads `formElement` from `wrapper.vm.$.exposed`, which is what a parent's template ref receives. It deliberately avoids `wrapper.vm`. A `<script setup>` component is closed, so `wrapper.vm` can reach bindings that were never exposed. An assertion through it would still pass with `defineExpose` deleted.
- `describe('FormCard — the seam between the page and its form')`:
  - The exposed value is the real `<form>` element, not a wrapper around it.
  - Slotted fields render inside that element.
  - A `submit` event on the form is emitted once to the page.
- `describe('FormCard — size, back link and slots')`:
  - The card defaults to `max-w-xl`, and `size="md"` gives `max-w-md`.
  - There is no back link, and no `<a>` element, without a target.
  - The slot order is before, fields, submit, after-submit, footer. `after-submit` renders inside the form and `footer` renders outside it.
  - `submitColor` and `submitTest` reach the button as the `bg-error` class and a `data-test` hook.

## Relationships
- This file has no dependency-graph neighbors.
- It imports the shared `vuetify` instance from `@/ui/vuetify`.
- It complements `tests/cross-cutting/form-idiom`. That test checks a page passes a `formElement`. This file checks that something is exposed on the other end.
- It documents the `useAppForm` contract: the composable calls `querySelector` on the exposed element to find focus targets.

## Notes
- The `wrapper.vm.$.exposed` access needs an `eslint-disable` for `no-unsafe-member-access`. TypeScript-ESLint cannot resolve a `.vue` SFC's instance type, and the comment in the file calls this deliberate.
- The slot-order test compares `indexOf` positions in the rendered HTML. Its needles are `s-before`, `class="field"`, `Save`, `s-after` and `s-footer`. It also uses `toSorted`.
