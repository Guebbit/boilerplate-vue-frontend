---
source: src/ui/molecules/InlineErrorAlert.vue
source_sha256: 3eedf94e69bfcf100e5e31c57b03a095b7f51f80218193a31dc3ca5b02e17344
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:32:11.956724+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/InlineErrorAlert.vue

## Purpose
A small Vue molecule that renders a blocked workflow's error as an inline alert. It uses `role="alert"` so assistive tech announces it as soon as it appears. This is why it renders in place rather than going through the toast queue, which a screen reader may have already moved past. It is meant to pair with `useBlockingError`. The file's doc comment points to `docs/understand/request-flow.md` for which failures belong here versus in a toast.

## Key elements
- **`message?: string`** (prop): the text to show. While it is `undefined` (or falsy), nothing renders. Callers bind it directly to `useBlockingError().message` and don't need their own `v-if`.
- **`type?: 'error' | 'warning'`** (prop, default `'error'`): use `'warning'` for an expected absence, such as a lookup that matched nothing. Use `'error'` for an actual failure. Bind it to `useBlockingError().type`.
- **Template**: a single `<v-alert>` rendered with `v-if="message"`, `density="compact"`, `role="alert"`, and `:text="message"`.

## Relationships
No dependency-graph neighbors. By its documentation, it is intended to be used with the `useBlockingError` composable, and its props are designed to be bound to that composable's `message` and `type`. There is no import of it in this file.

## Notes
- There is no `testId` prop. The template has one root element, so a caller's `data-test` attribute falls through to `<v-alert>`, for example `<InlineErrorAlert data-test="…" />`. The doc comment says this follows the convention of the other single-root molecules in the kit.
- Because of the `v-if`, an empty string `message` also renders nothing.
