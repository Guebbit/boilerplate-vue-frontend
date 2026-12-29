---
source: src/ui/molecules/InlineErrorAlert.vue
source_sha256: 32c5930ed44e659cfe2d89c38fe72b8062c8080d7e122e807ca3a8eb3c92aa0d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:14:27.810473+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/InlineErrorAlert.vue

## Purpose
A small Vue single-file component that renders a blocked workflow's error inline as a `<v-alert>` with `role="alert"`, so assistive tech announces it as soon as it appears. It renders inline rather than through the toast queue because a screen reader has usually moved past a toast by the time the user looks back at the form. It is designed to pair with `useBlockingError`. The file's comment points to `docs/understand/request-flow.md` for which failures belong inline and which belong in a toast.

## Key elements
- **`message?: string`**: the text to show. The alert renders nothing while it is `undefined` (`v-if="message"`), so callers bind it straight to `useBlockingError().message` and don't need their own `v-if`.
- **`type?: 'error' | 'warning'`**: defaults to `'error'`. Use `'warning'` for an expected absence, such as a lookup that matched nothing. Use `'error'` for an actual failure. Callers bind it straight to `useBlockingError().type`.
- **Default slot**: overrides the body content. It falls back to `{{ message }}`. It is for the same sentence with one part marked up, such as the language of a quoted word. `message` stays the plain sentence and still decides whether anything renders.
- **Template**: `<v-alert>` with `density="compact"`, `role="alert"`, and the content placed in the `#text` slot.

## Relationships
The dependency graph lists no neighbors. The file's comments say it pairs with the `useBlockingError` composable, and the template depends on Vuetify's `v-alert`. Neither is a graph edge.

## Notes
- There is no `testId` prop. Because the component has a single root element, `data-test` and other attributes fall through to `<v-alert>`. Callers write `<InlineErrorAlert data-test="…" />` directly, which the file says is the convention for every other single-root molecule in the kit.
- The slot only changes how the text is displayed. An empty or `undefined` `message` hides the alert even when slot content is supplied.
