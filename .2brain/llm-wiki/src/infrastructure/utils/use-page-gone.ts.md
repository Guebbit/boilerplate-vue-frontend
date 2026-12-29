---
source: src/infrastructure/utils/use-page-gone.ts
source_sha256: 191471d6fb8a33ad7521d734dbba62cca24d7568786f4995b4df6be03bafe77d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:09:42.841939+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-page-gone.ts

## Purpose
A small Vue composable that tells a caller whether the component (or effect scope) that started a request has since been disposed. It lets async handlers skip navigation when an answer arrives late. It also lets them skip showing a failure when the page it would appear on no longer exists. The module doc points to `docs/understand/request-flow-strategies.md#forms-and-late-answers`.

## Key elements
- `usePageGone(): () => boolean`: must be called during a component's setup. It returns a getter that reads `false` until the owning scope is disposed, then `true`.

## Relationships
No graph neighbors. The only dependency is `onScopeDispose` from `vue`.

## Notes
- It registers `onScopeDispose` with `failSilently = true` (Vue 3.5). Called outside any scope, it doesn't warn. The getter then always returns `false`, because no page exists that could go away.
- The state is a plain closure variable, not a ref. Callers have to call the getter at the moment they need the answer, and nothing reacts to the change.
