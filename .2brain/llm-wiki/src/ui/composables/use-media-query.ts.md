---
source: src/ui/composables/use-media-query.ts
source_sha256: 39d25d12b9553cc6bcafdff0efca31569f31ba90246780980ba80a6192d27af1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:27:32.770414+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-media-query.ts

## Purpose
Provides `useMediaQuery`, a Vue composable that returns a reactive ref tracking whether a CSS media query (e.g. `(hover: hover)`) currently matches. Vuetify only reads `matchMedia` for its theme and width breakpoints (`useDisplay()`), and `@vueuse/core` is not a dependency. This file is therefore the one place a component asks the browser about input modality (hover, pointer), which is not the same as width. The file's header points to `docs/understand/design-system.md` for background.

## Key elements
- `useMediaQuery(query: string): Readonly<Ref<boolean>>` is the only export.
  - It calls `matchMedia(query)` and seeds a `ref` with the current `matches` value.
  - It registers a `change` listener that copies `event.matches` into the ref.
  - It returns `readonly(matches)`, so callers cannot write to it.

## Relationships
No dependency-graph neighbors. It imports only `onScopeDispose`, `readonly`, `ref` and `Ref` from `vue`, and it uses the browser's `matchMedia` API.

## Notes
- The listener is removed through `onScopeDispose(..., true)`. The `true` argument suppresses Vue's warning when there is no active effect scope. A caller outside a scope, such as a unit test, therefore gets no warning, and its listener is never removed.
- `matchMedia` is called synchronously when the composable runs. The file has no guard for environments without `matchMedia` (for example SSR), so the composable assumes a browser-like environment.
- The query string is read once. The composable does not react to changes in the `query` argument.
