---
source: tests/support/unit/type-key-by-key.ts
source_sha256: 762b82c186e132e86f168c81aa688127b48c3d71ea82ef08638a68eeb1120ddc
context_sha256: b5498e7dade42a58f7c40d7ff3ea6062c160305ca4fded56d6059c3b70a8fa92
generated_at: 2026-12-29T06:20:17.966448+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/type-key-by-key.ts

## Purpose
A test helper that simulates a person typing into an input one character at a time. A single `setValue` of the whole string behaves like a paste and takes a different path through an input handler. This helper exercises the per-keystroke path and records what the component shows after each keystroke.

## Key elements
- `typeKeyByKey<T>(box, text, read): Promise<T[]>` is the only export, and it is async.
  - `box` is `Pick<DOMWrapper<HTMLInputElement>, 'element' | 'setValue'>`.
  - For each character of `text`, it calls `box.setValue(box.element.value + character)`, then `await flushPromises()`, then pushes `read()` onto the result array.
  - It returns the array of `read()` results, one per keystroke.

## Relationships
- Both neighbor specs, `src/modules/observability/tests/admin-audit-tab-credential.spec.ts` and `src/modules/personal-tokens/tests/all-view.spec.ts`, are listed as graph neighbors of this helper. They are presumably its consumers, using it to type into inputs and check state after each keystroke. The file itself shows no imports from them.
- It depends on `flushPromises` and the `DOMWrapper` type from `@vue/test-utils`.

## Notes
- Each keystroke appends to the current `box.element.value`, so any value the component rewrites, such as a masked or trimmed one, is built on in the next step.
- `read` runs only after `setValue` and `flushPromises` have both completed, so it sees the settled state.
- An empty `text` returns an empty array.
- The loop uses `for...of`, so it iterates by Unicode code point, not UTF-16 unit.
