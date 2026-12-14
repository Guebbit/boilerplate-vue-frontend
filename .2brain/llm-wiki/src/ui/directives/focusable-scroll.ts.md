---
source: src/ui/directives/focusable-scroll.ts
source_sha256: 1ce5d42f99aa61cd0e6d1011bb32fa68f2def9373afc1d902480cc11b5e12f34
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:31:33.703312+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/directives/focusable-scroll.ts

## Purpose
Vue directive that makes the horizontally scrolling inner wrapper of a Vuetify `v-table` keyboard-accessible. `v-table` scrolls inside an inner `.v-table__wrapper` div that is neither focusable nor named, so keyboard users can't scroll it (axe rule `scrollable-region-focusable`). The directive adds `tabindex=0` and, optionally, `role=region` plus an accessible name to that div.

## Key elements
- `vFocusableScroll` (export): a `Directive<HTMLElement, string | undefined>`. The directive value is the region's accessible name.
  - `mounted`: finds `.v-table__wrapper` inside the host element. If it exists, sets `tabIndex = 0`. If a name value is given, also sets `role="region"` and `aria-label`.
  - `updated`: if the wrapper exists and a value is given, re-applies `aria-label` so the name tracks the directive value.
- `WRAPPER_SELECTOR` (private): `'.v-table__wrapper'`, Vuetify's class for the inner scroller.

## Relationships
No graph neighbors. The file imports only the `Directive` type from `vue`. It is applied to a `v-table` in templates, for example `<v-table v-focusable-scroll="'Revenue'">`.

## Notes
- The selector depends on a Vuetify internal class, because `VTable` offers no prop, slot or ref for its scroller. A `css-allow vuetify-dom-query` comment marks this as intentional. A Vuetify change to that class would silently turn the directive into a no-op.
- Without a name, the wrapper is focusable but has no `role=region`, so it is not announced as a landmark.
- `updated` only updates `aria-label`. It does not add `role` if the value was empty at mount and later becomes non-empty. It also does not remove the label or role if the value is cleared.
- If the wrapper isn't found, the directive does nothing and does not retry.
