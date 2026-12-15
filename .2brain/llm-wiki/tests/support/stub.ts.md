---
source: tests/support/stub.ts
source_sha256: 32d7f69f2bb65e0973bf6be6e9fc5ee3b487445dc2d6d5f48cf90acfddaaf0aa
context_sha256: 96a2e1e7d1fa206a2093bd57cd3da05e40991087be432a080c7b7025ce0a6f6b
generated_at: 2026-12-14T12:02:36.255898+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/stub.ts

## Purpose
Provides `asStub`, the single sanctioned cast for hand-built test stubs. Stubs of framework types (e.g. `RouteLocationNormalized`, `AxiosError`) can't structurally satisfy the real type, so a cast is unavoidable. This helper centralizes it under a searchable, descriptive name instead of scattering `as unknown as T` through each suite.

## Key elements
- `asStub<T extends object>(value: unknown): T`: returns `value` cast to `T`. The caller states the target type explicitly, e.g. `asStub<AxiosError>(stub)`.

## Relationships
- Imported by the spec files in the account, antibot, locales and notes modules, such as `credential.spec.ts`, `sessions.spec.ts`, `store.spec.ts` and `notes-list-view.spec.ts`. They use it to build typed stubs.
- The paired backend has an identical seam in its own `tests/support/stub.ts`.

## Notes
- The `no-restricted-syntax` lint rule bans the inline double cast (`as unknown as T`) everywhere else, so tests should use `asStub` instead.
- The cast is unchecked. Nothing verifies that the stub matches `T`, so the test must supply every field the code under test reads.
- An `eslint-disable` for `@typescript-eslint/no-unnecessary-type-parameters` is intentional. The type parameter is the call site's declaration of what the value is.
