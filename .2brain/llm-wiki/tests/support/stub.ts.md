---
source: tests/support/stub.ts
source_sha256: 32d7f69f2bb65e0973bf6be6e9fc5ee3b487445dc2d6d5f48cf90acfddaaf0aa
context_sha256: bdfcf6f106e531e578aa2a2107ec6d141a0129e42e54dda100b2913f75934bf7
generated_at: 2026-12-29T05:15:16.858812+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/stub.ts

## Purpose
Provides the single sanctioned cast for hand-built test stubs. A stub rarely satisfies a framework type such as `RouteLocationNormalized` or `AxiosError`, so a cast is unavoidable. This file keeps that cast in one named, searchable helper instead of `as unknown as T` scattered across suites.

## Key elements
- `asStub<T extends object>(value: unknown): T` is the only export. It returns `value` cast to `T`, and the call site names the target type, e.g. `asStub<AxiosError>(stub)`.

## Relationships
The graph lists unit specs, notes specs, and e2e/unit support files as neighbors. They are the places where tests build partial framework objects and need a typed stub, and they would import `asStub` from here. The file itself has no imports, so it is a leaf dependency.

The header comment says the paired backend has an identical `tests/support/stub.ts`.

## Notes
- The inline double cast is banned elsewhere by the `no-restricted-syntax` ESLint rule, so `asStub` is the intended replacement.
- The helper does no runtime checking. It only silences the type system, so a stub's shape is the test author's responsibility.
- An `eslint-disable` for `@typescript-eslint/no-unnecessary-type-parameters` is deliberate. The type parameter is the call site's declaration.
