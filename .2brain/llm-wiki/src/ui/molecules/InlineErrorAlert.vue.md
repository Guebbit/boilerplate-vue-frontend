---
source: src/ui/molecules/InlineErrorAlert.vue
source_sha256: 32c5930ed44e659cfe2d89c38fe72b8062c8080d7e122e807ca3a8eb3c92aa0d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:13:01.964105+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/InlineErrorAlert.vue

## Purpose
A single-root Vue molecule that renders a blocked workflow's error inline as a Vuetify `<v-alert>` with `role="alert"`, so assistive tech announces it as soon as it appears. It exists instead of a toast because a screen reader has usually moved past a toast by the time the user returns to the form. The source says it pairs with `useBlockingError` and points to `docs/understand/request-flow.md` for which failures belong inline versus in a toast.

## Key elements
- **Props** (via `withDefaults(defineProps…)`):
  - `message?: string`: the text to show. While it is `undefined` (or otherwise falsy), nothing renders, so callers don't need their own `v-if`.
  - `type?: 'error' | 'warning'`: defaults to `'error'`. Use `'warning'` for an expected absence, such as a lookup that matched nothing, and `'error'` for a real failure.
- **Template**: `<v-alert v-if="message" :type="type" density="compact" role="alert">`. The text goes in the `#text` slot.
- **Default slot**: lets a caller supply the sentence with part of it marked up, for example the language of a quoted word. The fallback content is `{{ message }}`.

## Relationships
No graph neighbors. It uses Vuetify's `v-alert` and is designed to take its `message` and `type` from the `useBlockingError` composable, but neither is imported here.

## Notes
- There is no `testId` prop. `data-test` and other attributes fall through to the `<v-alert>` root, so callers write `<InlineErrorAlert data-test="…" />`. This is the convention for single-root molecules in this kit.
- `message` still decides whether the alert renders, even when a default slot is supplied. The slot only changes the content.
- Bind `message` and `type` directly to `useBlockingError().message` and `.type`.
