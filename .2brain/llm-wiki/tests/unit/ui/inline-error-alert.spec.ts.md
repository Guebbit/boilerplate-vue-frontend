---
source: tests/unit/ui/inline-error-alert.spec.ts
source_sha256: f5df195e656c1edef2cca249160cbd46f5d80fcaa8764b150d4e34ccf66cc7c6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:48:41.606115+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/inline-error-alert.spec.ts

## Purpose
Vitest unit tests for the `InlineErrorAlert.vue` molecule. They check the one real boundary in the component (whether `message` is set) and confirm that the other props and attributes pass straight through to the rendered Vuetify alert.

## Key elements
- `mountAlert(props)`: helper that mounts `InlineErrorAlert` with the Vuetify plugin installed. `props` overrides the defaults.
- **"the render boundary"** suite:
  - Nothing matching `[role=alert]` renders while `message` is unset.
  - Once `message` is given, `[role=alert]` renders and the wrapper text contains the message.
- **"the pass-through props"** suite:
  - The default tone gives the `.v-alert` element the `text-error` class.
  - `type: 'warning'` gives it `text-warning`. The test's use case is an expected absence.
  - A `data-test` attribute passed via `attrs` falls through to the rendered alert and can be found with `[data-test=save-error]`.

## Relationships
- The graph lists no neighbors for this file, so it has no tracked dependency-graph interactions.
- Outside the graph, it imports the component under test and the shared Vuetify instance (`@/ui/vuetify`), which it installs as a plugin on every mount.
- Uses `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`.

## Notes
- The file header says `role="alert"` is the reason the component exists instead of a bare `v-alert` at each call site. The tests check that role only through the render-boundary cases.
- The `data-test` test calls `mount` directly instead of `mountAlert`, because the helper only accepts `props` and not `attrs`.
