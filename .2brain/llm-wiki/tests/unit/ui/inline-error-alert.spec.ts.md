---
source: tests/unit/ui/inline-error-alert.spec.ts
generated_at: 2026-12-19T06:47:22.259000+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/inline-error-alert.spec.ts

## Purpose
Vitest unit tests for the `InlineErrorAlert.vue` molecule. The file's header comment says the component has one boundary worth testing on its own, whether `message` is set. The other behavior is prop pass-through, tested together. That includes the `role="alert"` that the comment gives as the reason the component exists instead of a bare `v-alert` at each call site.

## Key elements
- `mountAlert(props)`: helper that mounts `InlineErrorAlert` with the Vuetify plugin and optional props.
- **"the render boundary"** suite:
  - Nothing with `role=alert` renders when `message` is unset.
  - An alert renders and shows the text once `message` is given.
- **"the pass-through props"** suite:
  - The default tone is error: the `.v-alert` has class `text-error`.
  - `type: 'warning'` gives class `text-warning`. The test describes this as the tone for an expected absence.
  - A `data-test` attribute passed via `attrs` falls through to the rendered alert, so `[data-test=save-error]` is found.

## Relationships
- The file has no graph neighbors, so no dependency-graph links are documented here.
- It imports `@/ui/molecules/InlineErrorAlert.vue` (the component under test) and `@/ui/vuetify` (the Vuetify plugin instance, installed globally so Vuetify classes render). Neither is listed as a graph neighbor.
- It uses `vitest` as the test runner and `@vue/test-utils` for `mount`.

## Notes
- The tests assert on rendered DOM selectors (`[role=alert]`, `.v-alert`, `text-error`, `text-warning`). They depend on Vuetify's class naming.
- The `data-test` test calls `mount` directly instead of `mountAlert`, because `mountAlert` has no way to pass `attrs`.
