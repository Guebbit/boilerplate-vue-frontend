---
source: tests/unit/scripts/e2e/declared-statuses.spec.ts
source_sha256: 25ea0f63a4527dbd9d37ee7cebd72040efb3c4b2e5cc013d9015abb21d420586
context_sha256: ec73ef1b5482bb2a38eb549d9305452c5a94f0de2e82e2fae677df88f2c4edb0
generated_at: 2026-12-14T12:33:14.781282+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/declared-statuses.spec.ts

## Purpose
Vitest unit tests for `declaredStatuses` from `scripts/e2e/declared-statuses.ts`. The function reports which HTTP statuses an API contract (an OpenAPI-style YAML string) lists for a single operation. These tests pin down its output format and its behavior for missing operations.

## Key elements
- `SPEC`: an inline YAML contract with one path, `/orders/{id}/cancel`. Its `post` operation declares responses `"200"`, `"409"`, `"404"` (deliberately out of order) and `default`.
- Test "lists the numeric statuses of the operation, ascending": `declaredStatuses(SPEC, 'POST', '/orders/{id}/cancel')` must equal `[200, 404, 409]`. The result contains numbers only, sorted ascending. The `default` entry is excluded.
- Test "is empty for an operation or a path the contract does not carry": it expects `[]` for a method the path doesn't define (`GET` on the cancel path) and for an unknown path (`/nope`).

## Relationships
- Imports `declaredStatuses` from `scripts/e2e/declared-statuses.ts`, which is the only module under test. Its signature, as the tests use it, is `(specText, method, path)` and it returns `number[]`.

## Notes
- The method is passed in upper case (`'POST'`), even though the spec keys it as lowercase `post`. The function therefore handles the case mapping.
- The spec is passed as raw text, not a parsed object.
- The path is matched literally, including the `{id}` template.
