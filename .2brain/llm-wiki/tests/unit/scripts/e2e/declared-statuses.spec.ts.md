---
source: tests/unit/scripts/e2e/declared-statuses.spec.ts
source_sha256: 25ea0f63a4527dbd9d37ee7cebd72040efb3c4b2e5cc013d9015abb21d420586
context_sha256: ec73ef1b5482bb2a38eb549d9305452c5a94f0de2e82e2fae677df88f2c4edb0
generated_at: 2026-12-14T09:17:16.449745+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/declared-statuses.spec.ts

## Purpose
Vitest unit spec for `declaredStatuses` from `scripts/e2e/declared-statuses.ts`. It verifies that the helper returns the HTTP statuses an OpenAPI-style contract declares for a single operation (method plus path).

## Key elements
- `SPEC` — inline YAML fixture with one path, `/orders/{id}/cancel`, whose `post` operation declares responses `"200"`, `"409"`, `"404"` (deliberately out of order) and `default`.
- Test "lists the numeric statuses of the operation, ascending" — `declaredStatuses(SPEC, 'POST', '/orders/{id}/cancel')` must equal `[200, 404, 409]`. This shows the result is numeric, sorted ascending, and excludes `default`.
- Test "is empty for an operation or a path the contract does not carry" — `GET` on the same path, and `POST` on `/nope`, must both return `[]`.

## Relationships
- Imports and exercises `declaredStatuses` from `scripts/e2e/declared-statuses.ts` (the only neighbor). Its signature, as used here, is `(specText, method, path)` returning `number[]`.

## Notes
- The method is passed in uppercase (`'POST'`) while the spec key is lowercase (`post`), so the implementation must normalize case. This is inferred from the test and not checked against the source.
- The spec is passed as a raw YAML string, not a parsed object.
