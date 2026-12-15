---
source: tests/unit/ui/inline-error-alert.spec.ts
generated_at: 2026-12-15T05:41:41.310757+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/inline-error-alert.spec.ts

## Purpose
Vitest unit tests for the `InlineErrorAlert.vue` molecule. The file's header comment says the component has one boundary worth testing on its own, which is whether `message` is set. Everything else (tone, text, `role="alert"`) is a direct prop pass-through and is checked together rather than in isolation.

## Key elements
- `mountAlert(props)` is a helper that mounts `InlineErrorAlert` with the given props and the `vuetify` plugin installed globally.
- **"the render boundary" tests**
  - With `message` unset, no `[role=alert]` element is rendered.
  - With a `message`, a `[role=alert]` element is rendered and the wrapper text contains the message.
- **"the pass-through props" tests**
  - By default, `.v-alert` has the `text-error` class.
  - With `type: 'warning'`, `.v-alert` has the `text-warning` class. The test describes this as the tone for an expected absence.
  - A `data-test` attribute passed via `attrs` falls through to the rendered alert, so `[data-test=save-error]` is found. The test mounts the component directly instead of using `mountAlert`, because it needs `attrs`.

## Relationships
- The graph lists no neighbors, so the file has no tracked dependency-graph connections.
- It imports the component under test (`@/ui/molecules/InlineErrorAlert.vue`) and the Vuetify instance (`@/ui/vuetify`), which is installed as a plugin on each mount. It also uses `mount` from `@vue/test-utils`, and `describe`, `it` and `expect` from `vitest`.

## Notes
- The tests rely on Vuetify's rendered output: the `.v-alert` class and the `text-error` and `text-warning` tone classes. A Vuetify upgrade that changes those class names could break them.
- The header comment says `role="alert"` is the reason this component exists instead of a bare `v-alert` at each call site.
