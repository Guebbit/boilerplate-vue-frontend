---
source: tests/support/stub.ts
source_sha256: 32d7f69f2bb65e0973bf6be6e9fc5ee3b487445dc2d6d5f48cf90acfddaaf0aa
context_sha256: d7695dfaf3a0a22c0a35eeba6ca59aadff4c853dc9beef2dc34f21e10f3f9923
generated_at: 2026-12-29T06:18:43.911402+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/stub.ts

## Purpose
Provides a single, named cast helper for hand-built test stubs. Stubs such as a `RouteLocationNormalized` or an `AxiosError` can't structurally satisfy the framework types they stand in for, so a cast is unavoidable. This file centralizes that cast. That replaces scattered inline `as unknown as T` casts, and it gives reviewers something to search for.

## Key elements
- `asStub<T extends object>(value: unknown): T` is the only export. It returns `value as T` and does nothing at runtime. The caller names the target type, as in `asStub<AxiosError>(stub)`.

## Relationships
The neighbors are spec files under `src/modules/` (`account`, `antibot`, `api-keys`, `locales`), which sit in the dependency graph as consumers of this helper. They use `asStub` to type their partial stubs. The file's header comment says the paired backend has an identical seam in its own `tests/support/stub.ts`.

## Notes
- The header comment says the `no-restricted-syntax` ESLint rule bans the inline double cast everywhere else, so `asStub` is the sanctioned way to cast stubs.
- An `eslint-disable` for `@typescript-eslint/no-unnecessary-type-parameters` is deliberate. The type parameter is the call site's declaration of what the stub represents.
- The cast is unchecked. Nothing verifies that the stub actually has the shape of `T`.
