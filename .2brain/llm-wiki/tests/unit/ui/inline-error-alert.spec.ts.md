---
source: tests/unit/ui/inline-error-alert.spec.ts
generated_at: 2026-12-14T12:44:02.844533+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/inline-error-alert.spec.ts

## Purpose
Vitest unit tests for the `InlineErrorAlert.vue` molecule. They cover its one real boundary, whether `message` is set, and show that the remaining behavior (alert tone, text, `role="alert"`, attribute fallthrough) passes straight through to the rendered Vuetify alert.

## Key elements
- `mountAlert(props)`: helper that mounts `InlineErrorAlert` with the given props and the Vuetify plugin installed.
- **"the render boundary" tests**:
  - With no `message`, no `[role=alert]` element is rendered.
  - With a `message`, `[role=alert]` exists and the text contains the message.
- **"the pass-through props" tests**:
  - By default, `.v-alert` has the `text-error` class.
  - With `type: 'warning'`, `.v-alert` has the `text-warning` class. The test names this case "an expected absence".
  - A `data-test` attribute passed via `attrs` reaches the rendered alert, so `[data-test=save-error]` is found.

## Relationships
- The file has no graph neighbors, so it has no tracked dependency-graph interactions.
- It imports the component under test and the Vuetify setup directly. These are plain imports, not graph links: `@/ui/molecules/InlineErrorAlert.vue` and `@/ui/vuetify`, the latter installed as a plugin so the Vuetify classes (`.v-alert`, `text-error`, `text-warning`) are rendered.
- It uses `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`.

## Notes
- The file's header comment says `role="alert"` is the reason this component exists instead of a bare `v-alert` at each call site.
- The `data-test` test calls `mount` directly rather than `mountAlert`, because the helper only takes `props`, not `attrs`.
