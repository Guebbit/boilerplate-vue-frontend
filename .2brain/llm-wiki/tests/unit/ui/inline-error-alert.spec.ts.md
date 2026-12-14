---
source: tests/unit/ui/inline-error-alert.spec.ts
generated_at: 2026-12-14T09:27:49.254782+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/inline-error-alert.spec.ts

## Purpose
Vitest unit spec for the `InlineErrorAlert` molecule (`InlineErrorAlert.vue`, imported through the `@/ui/molecules/` alias). It tests the component's single real boundary, whether `message` is set. It also checks that the other props (tone, text, `data-test`) pass straight through to the rendered Vuetify alert.

## Key elements
- `mountAlert(props)`: helper that mounts `InlineErrorAlert` with the given props and the shared `vuetify` plugin installed.
- **"the render boundary" tests**:
  - With no `message`, no `[role=alert]` element exists.
  - With a `message`, `[role=alert]` exists and the wrapper text contains the message.
- **"the pass-through props" tests**:
  - The default tone gives the `.v-alert` the `text-error` class.
  - `type: 'warning'` gives it `text-warning`. The test frames this as the tone for an expected absence.
  - A `data-test` attribute passed via `attrs` falls through to the rendered alert, so `[data-test=save-error]` is found. This test calls `mount` directly because the helper cannot pass `attrs`.

## Relationships
- No graph neighbors are recorded for this file.
- Imports the component under test via the `@/ui/molecules/InlineErrorAlert.vue` alias.
- Imports the app's `vuetify` instance from `@/ui/vuetify` and installs it as a plugin.
- Uses `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`.

## Notes
- The file's header comment explains that `role="alert"` is the reason the component exists instead of a bare `v-alert` at each call site. The tests treat it as the marker for whether the alert rendered.
- Tone is checked through Vuetify's generated classes (`text-error`, `text-warning`), so the tests depend on how Vuetify renders `.v-alert`.
