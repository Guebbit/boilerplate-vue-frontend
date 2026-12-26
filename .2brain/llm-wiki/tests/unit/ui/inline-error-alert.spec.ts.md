---
source: tests/unit/ui/inline-error-alert.spec.ts
source_sha256: f5df195e656c1edef2cca249160cbd46f5d80fcaa8764b150d4e34ccf66cc7c6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:01:48.246114+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/inline-error-alert.spec.ts

## Purpose
Vitest unit tests for the `InlineErrorAlert.vue` molecule. The file's header comment says the component has one boundary worth testing on its own, whether `message` is set. The remaining behavior (alert type, text, `role="alert"`) is prop pass-through to `v-alert`, so it is tested together rather than in isolation.

## Key elements
- `mountAlert(props)`: a local helper that mounts `InlineErrorAlert` with the Vuetify plugin installed. The given props are passed through as-is.
- **"the render boundary" tests**
  - With no `message`, no `[role=alert]` element is rendered.
  - With a `message`, `[role=alert]` exists and the wrapper text contains the message.
- **"the pass-through props" tests**
  - The default tone gives the `.v-alert` element the `text-error` class.
  - `type: 'warning'` gives it the `text-warning` class. The test uses this for an expected absence, such as no matching order.
  - A `data-test` attribute passed via `attrs` falls through to the rendered alert, so `[data-test=save-error]` is found. This test calls `mount` directly because the helper only passes props.

## Relationships
- The file has no dependency-graph neighbors, so no other tracked file is linked to it through the graph.
- It imports the component under test, `InlineErrorAlert.vue`, and the `vuetify` plugin, which it installs globally so the `v-alert` classes render. It also uses `mount` from `@vue/test-utils` and `vitest`.

## Notes
- The tests assert on Vuetify's rendered output: the `.v-alert` selector and the `text-error` and `text-warning` classes. Vuetify upgrades or markup changes could break them.
- `role="alert"` is the stated reason the component exists instead of a bare `v-alert` at each call site. The tests check it only through the `[role=alert]` selector.
