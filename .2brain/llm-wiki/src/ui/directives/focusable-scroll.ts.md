---
source: src/ui/directives/focusable-scroll.ts
source_sha256: 1ce5d42f99aa61cd0e6d1011bb32fa68f2def9373afc1d902480cc11b5e12f34
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:28:45.310073+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/directives/focusable-scroll.ts

## Purpose
Vue directive that makes the horizontally scrolling area inside a Vuetify `v-table` reachable by keyboard and named for screen readers. `v-table` scrolls inside an inner `.v-table__wrapper` div that offers no way to focus or label it, so keyboard users can't scroll it (axe rule `scrollable-region-focusable`). The directive is applied to the `v-table` and configures that inner div.

## Key elements
- `vFocusableScroll`: `Directive<HTMLElement, string | undefined>`. The value is the region's accessible name.
  - `mounted`: finds `.v-table__wrapper` inside the host element and sets `tabIndex = 0`. If a name is given, it also sets `role="region"` and `aria-label`. If the wrapper is missing, it does nothing.
  - `updated`: updates `aria-label` to match the current value. It does nothing if the wrapper is missing or the value is empty.
- `WRAPPER_SELECTOR` (private): `'.v-table__wrapper'`, Vuetify's own class for the scroller. It is marked `css-allow vuetify-dom-query` because `VTable` exposes no prop, slot or ref for the inner element.

## Relationships
No graph neighbors. The file imports only the `Directive` type from `vue`.

## Notes
- Usage: `<v-table v-focusable-scroll="'Revenue'">`.
- Without a name, the wrapper is focusable but has no `role="region"` and is not announced as a landmark.
- `updated` only sets `aria-label`. It does not add `role` or `tabindex`, and it does not remove the label when the value becomes empty. If a name is first supplied after mount, the label is set but `role="region"` is not.
- The directive depends on Vuetify's internal class name, so a Vuetify change to that class would silently turn it into a no-op.
