---
source: tests/unit/infrastructure/http/array-parameters.spec.ts
source_sha256: 841a1b9f5c7b20fb63224e8cc4e1eeedc0d179d639235c9ebb98264431906110
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:53:18.834223+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/array-parameters.spec.ts

## Purpose
A Vitest unit test that checks that an array query parameter is serialized the way the API contract declares it (`style: form, explode: true`, i.e. `?id=a&id=b`). axios' default is `?id[]=a&id[]=b`, which the backend rejects as an unknown field. A test that mocks the whole transport would miss this, so the test uses the real generated client and the real axios instance.

## Key elements
- `originalAdapter`: the shared instance's original `defaults.adapter`. An `afterEach` hook restores it after every test.
- `urlOf(call)`: a helper that replaces `instance.defaults.adapter` with a stub. The stub records `instance.getUri(config)` and returns a canned 200 response with `{ items: [] }`. It resolves to the captured URL.
- The `an array query parameter` test: calls `listUsers({ id: ['a', 'b'] })` and expects the URL to contain `/users?id=a&id=b` and not to contain `%5B` (an encoded `[`).

## Relationships
- The dependency graph lists no neighbors for this file.
- It imports `listUsers` from `@api`, the generated client function under test. It is real, not mocked.
- It imports `instance` from `@/infrastructure/http/client.ts`, the shared axios instance. Its real defaults, including the param serialization, are exercised. Only the adapter is swapped.

## Notes
- The file's first line is `// requires-module: users`. It marks the test as depending on the `users` module.
- The only test double is the adapter. It captures the request instead of sending it, so no network call happens.
- The test asserts the URL axios builds from the request config. It does not assert anything about the response.
