---
source: tests/unit/infrastructure/http/array-parameters.spec.ts
generated_at: 2026-12-15T05:31:26.864845+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/array-parameters.spec.ts

## Purpose
A unit test that checks the shared axios instance serializes array query parameters the way the API contract declares (`?id=a&id=b`, i.e. `style: form, explode: true`). axios' default is `?id[]=a&id[]=b`, which the backend rejects as an unknown field (a 422). A client that mocks the whole transport wouldn't catch this, so the test uses the real instance and stubs only the adapter.

## Key elements
- `originalAdapter`: the instance's default adapter, saved so it can be restored.
- `afterEach` hook: restores `instance.defaults.adapter` after each test.
- `urlOf(call)`: swaps in a fake adapter that records `instance.getUri(config)` and returns a canned 200 response (`{ items: [] }`). It runs `call()` and resolves with the URL that would have been requested.
- Test `an array query parameter`: calls `instance.get('/notes', { params: { id: ['a', 'b'] } })`. It expects the URL to contain `/notes?id=a&id=b` and not contain `%5B`, which would mean brackets were encoded.

## Relationships
This file has no graph neighbors. Its only dependencies are outside the graph: the shared axios `instance` imported from `@/infrastructure/http/client.ts` (the instance whose default params serializer is under test), the `InternalAxiosRequestConfig` type from `axios`, and the `vitest` test APIs.

## Notes
- It calls plain `instance.get` with a literal `params` rather than a generated client call. The file's header says no generated call in this tier declares an array parameter, so the serializer under test belongs to the instance, not to any operation.
- The test mutates `instance.defaults.adapter` globally and relies on `afterEach` to restore it.
