---
source: src/modules/account/tests/use-password-strength.spec.ts
source_sha256: 211d7d88ab7c410464db3a750c8cdf356cc3cdba10df4c2d84f0604f98180e1c
context_sha256: 00fdf00554d9a18c5cb8dd5a106853a038f8192c26c343118d180af6b0aefe2f
generated_at: 2026-12-14T10:32:10.773261+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/use-password-strength.spec.ts

## Purpose
Vitest spec for the `usePasswordStrength` composable. It verifies that the composable derives a zxcvbn score from a reactive password ref, using a mocked zxcvbn library so no real dictionaries are loaded.

## Key elements
- **`check`**: a `vi.fn()` stub standing in for zxcvbn's `check`. Each test sets its return value, e.g. `{ score: 3 }`.
- **`vi.mock('@zxcvbn-ts/core')`**: replaces `ZxcvbnFactory` with a named `function` (`zxcvbnFactoryMock`) that returns `{ check }`.
- **`vi.mock('@zxcvbn-ts/language-common')` and `vi.mock('@zxcvbn-ts/language-en')`**: return empty `dictionary`, `adjacencyGraphs` and `translations` objects.
- **Test: scores a non-empty password**: setting the password to `'correct-horse'` leads to `score` becoming `3`, and `check` is called with that value.
- **Test: clears the score for an empty password**: after a score is set, setting the password to `''` makes `score` satisfy `toBeUndefined`, and `check` is not called again.
- **Test: rescoring a changed password**: changing the password to `'second-candidate'` updates `score` from `1` to `4`, and `check` is last called with the new value.

## Relationships
- Imports `usePasswordStrength` from `src/modules/account/composables/use-password-strength.ts`, the only unit under test. The composable takes a `ref` of the password and returns an object with a `score` ref.
- The mocks target the zxcvbn packages that the composable loads. The file header says it loads them by dynamic import on first use.

## Notes
- The tests are asynchronous. Each one uses `vi.waitFor` to wait for `score` to settle, which matches the lazy loading described in the header.
- `ZxcvbnFactory` is a named function rather than an arrow function because the real export is constructed with `new`. Its body is passed directly to `vi.fn`, because `mockReset` restores that body and would discard a `mockImplementation`.
