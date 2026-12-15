---
source: src/ui/molecules/TourButton.vue
source_sha256: a2eb3138d9e1f5c71621a6a9d40a77de70da0bbb6af0ff3161056edcb6fde0bd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:23:22.967159+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/TourButton.vue

## Purpose
A small "?" help button that pages offering a guided tour display. It holds no tour logic. Clicking it adds `?tour=<id>` to the current route's query, the same entry point used by the account menu and docs links. The app shell's `AppTourHost` then opens the tour. It is hidden when the deployment has disabled tours.

## Key elements
- **Prop `tour: string`**: the catalogue id of the tour this page offers.
- **`enabled`**: the result of `readToursEnabled()` from `src/infrastructure/runtime-config.ts`. It is read once, when the component is set up, and gates rendering with `v-if`.
- **`open()`**: calls `router.push` with `{ query: { ...route.query, tour: props.tour } }`. This keeps the other query values and sets `tour`.
- **Template**: a text-variant, small `v-btn` with a `CircleHelp` icon from `lucide-vue-next` (size 18, `aria-hidden`) followed by the text `tours.button-text`. Its `aria-label` is `tours.button-label`, and it has `data-test="tour-<id>"`.

## Relationships
- Uses `vue-router` (`useRouter`, `useRoute`) to set the query, and `vue-i18n` for the label and text.
- Defers to `AppTourHost` in the app shell, which is not imported here and reacts to the `tour` query parameter.

## Notes
- `open` discards the promise returned by `router.push` and suppresses the `no-floating-promises` lint rule. A failed navigation is reported through `router.onError` (`src/app/router/index.ts`).
- Because `enabled` is read once, a change to the flag at runtime will not show or hide the button.
- Only the `tour` key is overwritten in the query. Pushing without a path keeps the current route.
