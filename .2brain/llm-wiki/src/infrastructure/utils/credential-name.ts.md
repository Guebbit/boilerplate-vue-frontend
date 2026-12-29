---
source: src/infrastructure/utils/credential-name.ts
source_sha256: aff723ffbc0be44a4961856825e8738ab0480c0e37545457ffc14e56f65f0b1f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:53:26.497862+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/credential-name.ts

## Purpose
Reduces a typed or pasted credential to its public name, so a whole secret never lands in a filter's address, the browser's history or a request log. It covers keys and personal tokens in the `sk_` and `pat_` formats.

## Key elements
- `toKeyName(value?)` trims the input. If it holds a whole credential (`sk_` or `pat_`, then 8 characters, then at least one more `[\w-]` character), it returns only the prefix and the 8 characters. This also works after "Bearer ". Anything else comes back trimmed, and `undefined` stays `undefined`.
- `writeKeyName(filters, value)` writes the name from `toKeyName` into `filters.credential`. It makes sure the filter box shows the cut value and not the secret.

## Relationships
No graph neighbors. The only dependency is `nextTick` from `vue`, which `writeKeyName` uses.

## Notes
- The cut starts at the first character after the 8-character name, so a key typed by hand never keeps any of the secret.
- A value that is already only a name, with no more than 8 characters after the prefix, passes through trimmed.
- `writeKeyName` has a workaround for Vue reactivity. If the cut name equals the current `filters.credential` but differs from the trimmed input, setting it again would not re-render, and the box would keep showing the secret. In that case the function sets `credential` to `''`, then restores the name in `nextTick`.
- Otherwise it assigns the name directly and returns.
- The `nextTick` promise is deliberately not awaited (`void`, with an ESLint disable comment).
