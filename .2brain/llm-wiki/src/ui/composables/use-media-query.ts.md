---
source: src/ui/composables/use-media-query.ts
source_sha256: 39d25d12b9553cc6bcafdff0efca31569f31ba90246780980ba80a6192d27af1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:30:19.534433+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-media-query.ts

## Purpose
Provides `useMediaQuery`, a Vue composable that returns a reactive boolean tracking whether a CSS media query (e.g. `(hover: hover)`) currently matches. It exists because Vuetify only uses `matchMedia` for its theme and width breakpoints (`useDisplay()`), and `@vueuse/core` is not a dependency. This is therefore the single place components query the browser about input modality (hover, pointer), which is distinct from width (see `docs/understand/design-system.md`).

## Key elements
- `useMediaQuery(query: string): Readonly<Ref<boolean>>`: the only export.
  - Calls `matchMedia(query)` and seeds a `ref` with the initial `matches` value.
  - Registers a `change` listener on the `MediaQueryList` that copies `event.matches` into the ref.
  - Registers removal of that listener via `onScopeDispose`.
  - Returns the ref wrapped in `readonly`, so callers cannot write to it.

## Relationships
No graph neighbors. The file imports only `onScopeDispose`, `readonly`, `ref`, and the `Ref` type from `vue`, and uses the browser's global `matchMedia`.

## Notes
- `onScopeDispose` is called with `true` as its second argument, so no warning is emitted when there is no active scope. A caller outside a scope (e.g. a unit test) never has its listener removed.
- `matchMedia` is called directly and unguarded. The code has no handling for an environment where it is absent.
- Each call creates its own `MediaQueryList` and listener. Nothing is shared or cached between calls.
