---
source: src/ui/molecules/InlineErrorAlert.vue
source_sha256: 3eedf94e69bfcf100e5e31c57b03a095b7f51f80218193a31dc3ca5b02e17344
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:29:28.078818+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/InlineErrorAlert.vue

## Purpose
A small Vue molecule that renders a blocked workflow's error as an inline alert. It uses `role="alert"`, so assistive tech announces it as soon as it appears. That is why it renders in place instead of going through the toast queue. It pairs with the `useBlockingError` composable. `docs/understand/request-flow.md` explains which failures belong here and which belong in a toast.

## Key elements
- **Default export (`<script setup>` component):** a single `<v-alert>` with `density="compact"`, `role="alert"`, and `:text="message"`.
- **`message?: string` prop:** the text to show. While it is `undefined` (falsy), the component renders nothing (`v-if="message"`). Callers bind it directly to `useBlockingError().message` and don't need their own `v-if`.
- **`type?: 'error' | 'warning'` prop:** defaults to `'error'`. Use `'warning'` for an expected absence, such as a lookup that matched nothing. Use `'error'` for an actual failure. Bind it to `useBlockingError().type`.

## Relationships
The dependency graph lists no neighbors. The file's own comments say it pairs with the `useBlockingError` composable, whose `message` and `type` map onto its props. It also renders Vuetify's `<v-alert>`.

## Notes
- **No `testId` prop:** the component has exactly one root element, so a caller's `data-test` attribute falls through to `<v-alert>`. Write `<InlineErrorAlert data-test="…" />` directly. The comments say every other single-root molecule in the kit follows the same convention.
- **Root-less when empty:** the root is conditional, so nothing is in the DOM while `message` is unset.
