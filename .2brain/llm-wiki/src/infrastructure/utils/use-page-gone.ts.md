---
source: src/infrastructure/utils/use-page-gone.ts
source_sha256: 191471d6fb8a33ad7521d734dbba62cca24d7568786f4995b4df6be03bafe77d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:54:32.404724+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-page-gone.ts

## Purpose
A small Vue composable that reports whether the component (or effect scope) that started a request has been disposed by the time the response arrives. A late success must not navigate the user, and a late failure has no page left to display on. The module's doc comment points to `docs/understand/request-flow-strategies.md#forms-and-late-answers`.

## Key elements
- `usePageGone(): () => boolean`: call it during a component's `setup`. It registers an `onScopeDispose` callback that sets an internal `gone` flag, and returns a getter that reads the flag. The flag is `false` until the scope is disposed.

## Relationships
The file imports only `onScopeDispose` from `vue`. The dependency graph lists no neighbors, so nothing else is shown to use it here.

## Notes
- `onScopeDispose` is called with `failSilently = true` (Vue 3.5). Outside a component or effect scope it does nothing and doesn't warn. No page exists that could go away, so the getter then always returns `false`.
- The getter is read-only and the state is one-way. Once the scope is disposed, `gone` never resets.
- It must be called synchronously during setup, or inside an active effect scope. Otherwise no disposal hook is registered.
