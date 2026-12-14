---
source: tests/support/stub.ts
source_sha256: 32d7f69f2bb65e0973bf6be6e9fc5ee3b487445dc2d6d5f48cf90acfddaaf0aa
context_sha256: 2477a17fb08efbbad763b65cbb2cf8a37970c3eefcc643b35397ae6df8c38a74
generated_at: 2026-12-14T08:50:57.933339+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/stub.ts

## Purpose
Provides `asStub`, the single sanctioned cast for hand-built test stubs. Stubs (e.g. a `RouteLocationNormalized` or an `AxiosError`) can't structurally satisfy the framework types they replace, so a cast is unavoidable. This helper centralizes that cast under a searchable, descriptive name instead of scattering `as unknown as T` through every suite.

## Key elements
- `asStub<T extends object>(value: unknown): T` — returns `value` cast to `T`. The type parameter is supplied at the call site, e.g. `asStub<AxiosError>(stub)`.

## Relationships
- The neighbors are consumers: unit specs under `tests/unit/app/` and `tests/unit/infrastructure/`, the notes list view spec, and the support modules under `tests/support/e2e/` and `tests/support/unit/`.
- The paired backend has an identical `tests/support/stub.ts` in its own tests.

## Notes
- `no-restricted-syntax` bans the inline `as unknown as T` double cast everywhere else, so this helper is the intended way to build stubs.
- The cast is unchecked. Nothing verifies that the value matches `T`.
- An `eslint-disable` for `@typescript-eslint/no-unnecessary-type-parameters` is deliberate, because `T` is the call site's declaration.
