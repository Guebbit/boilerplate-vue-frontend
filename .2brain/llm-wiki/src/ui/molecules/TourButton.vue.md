---
source: src/ui/molecules/TourButton.vue
generated_at: 2026-12-14T08:33:52.520369+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/TourButton.vue

## Purpose
A small "?" help button that a page with a guided tour places in its UI. It contains no tour logic. Clicking it adds `?tour=<id>` to the current route's query string. This is the same entry point the account menu and docs links use, and the app shell's `AppTourHost` handles the rest. The button is hidden when the deployment has tours disabled.

## Key elements
- **Prop `tour: string`**: the catalogue id of the tour the page offers.
- **`enabled`**: the result of `readToursEnabled()` from `src/infrastructure/runtime-config.ts`. It is read once during setup and gates rendering with `v-if`.
- **`open()`**: calls `router.push({ query: { ...route.query, tour: props.tour } })`, so existing query values are kept.
- **Template**: a text-variant, small `v-btn` with a `CircleHelp` icon (lucide, size 18, `aria-hidden`) and the label `t('tours.button-text')`. The accessible name is `t('tours.button-label')`. The test hook is `data-test="tour-<id>"`.

## Relationships
- `vue-router`: `useRouter` and `useRoute` supply the push and the current query.
- `vue-i18n`: supplies the `tours.button-label` and `tours.button-text` strings.
- `AppTourHost` (named in the source comment, not imported): it reacts to the `tour` query parameter and runs the tour.

## Notes
- `open` discards the promise returned by `router.push` and carries an eslint-disable for `no-floating-promises`. Failed navigations are expected to be reported through `router.onError` (`src/app/router/index.ts`).
- `enabled` is not reactive. It is evaluated once per component instance.
