---
source: src/ui/molecules/TourButton.vue
source_sha256: a2eb3138d9e1f5c71621a6a9d40a77de70da0bbb6af0ff3161056edcb6fde0bd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:31:17.292816+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/TourButton.vue

## Purpose
The "?" help button that a page with a guided tour shows. It contains no tour logic. Clicking it adds `?tour=<id>` to the current route's query. The app shell's `AppTourHost` then opens the tour. The account menu and docs links use the same entry point. The button is hidden when the deployment has tours disabled.

## Key elements
- **Prop `tour: string`**: the catalogue id of the tour the page offers.
- **`enabled`**: the result of `readToursEnabled()` from `src/infrastructure/runtime-config.ts`. It is read once, and the button renders only when it is true (`v-if`).
- **`open()`**: calls `router.push({ query: { ...route.query, tour: props.tour } })`. Other query values are kept and `tour` is set or overwritten.
- **Template**: a text-variant, small `v-btn` with a `CircleHelp` icon (lucide, size 18, `aria-hidden`) and a text label. It has an `aria-label` and `data-test="tour-<tour>"`.

## Relationships
- `AppTourHost` (named in the file's doc comment, not imported): reacts to the `tour` query parameter and runs the tour.

## Notes
- `open` discards the `router.push` promise with `void`. The eslint no-floating-promises rule is disabled on that line, with the comment that failed navigations are reported through `router.onError` (`src/app/router/index.ts`).
- The `tour` id is not validated here. Resolving it against the catalogue is left to the shell.
