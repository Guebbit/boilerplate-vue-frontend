---
source: tests/unit/ui/form-card.spec.ts
source_sha256: 754de362fea0e30e6bb73ef1f5fc0278ab5009568bdc0cee1b67b82e0138a6e3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:27:25.131913+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/form-card.spec.ts

## Purpose
Unit tests for the `FormCard.vue` organism (`src/ui/organisms/FormCard.vue`), the card that `ProductCreate` and `UserCreate` submit through. The tests pin the seam created when the `<form>` moved one level below the page that owns form state: `useAppForm` reaches the form through `defineExpose`, and if that link breaks, errors still display but focus never moves, leaving screen-reader users submitting into silence.

## Key elements
- `router` — memory-history Vue Router with a single `ProductsList` route (`/:locale/products`), installed so the card's back link can resolve.
- `BACK_LINK` — default props: `backTo: { name: 'ProductsList' }` and `backLabel: 'Back to the list'`.
- `mountCard(props, slots)` — mounts `FormCard` with `submitLabel: 'Save'`, a default slot containing `<input class="field" name="title" />`, and the `vuetify` and `router` plugins. Props and slots can be overridden.
- `exposedFormOf(wrapper)` — reads `formElement` from `wrapper.vm.$.exposed` rather than `wrapper.vm`. A `<script setup>` component is closed, so `wrapper.vm` would reach its bindings even without `defineExpose`, and the test would pass with the expose deleted. The helper carries an ESLint disable for the internal `.$` access.
- Suite "the seam between the page and its form":
  - The exposed value is the real `<form>` element, not a wrapper around it.
  - Slotted fields render inside that element.
  - A `submit` event is emitted once on form submit.
- Suite "size, back link and slots":
  - Default size has `max-w-xl`, and `size="md"` gives `max-w-md`.
  - No back link (no anchors, no "Back" text) when no target is given.
  - Slot order is before, fields, submit button, after-submit, footer. `after-submit` is inside the `<form>` and `footer` is outside it.
  - `submitColor` and `submitTest` produce a `[data-test=go]` button with the `bg-error` class.

## Relationships
No graph neighbors. The file imports the `@/ui/vuetify` plugin directly, along with the component under test. The header comment references `tests/cross-cutting/form-idiom`, which checks that a page passes a `formElement`. This file checks the other end, that the card exposes one.

## Notes
- Focus lookup works by querying the form container, so the slotted fields must be inside the `<form>`. This is why one test asserts that.
- Only the `after-submit` slot is asserted to sit inside the form. `before` and `footer` placement is only checked through ordering, and `footer` is explicitly outside.
- The slot-order test uses `toSorted`, which needs a runtime that supports it (Node 20+).
