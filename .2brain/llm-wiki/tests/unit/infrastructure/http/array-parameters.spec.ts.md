---
source: tests/unit/infrastructure/http/array-parameters.spec.ts
generated_at: 2026-12-14T09:02:42.206640+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/array-parameters.spec.ts

## Purpose
A Vitest unit test verifying that the shared axios instance serializes array query parameters as the API contract declares (`?id=a&id=b`, i.e. `style: form, explode: true`). The backend rejects any other form as an unknown field. axios' default is `?id[]=a&id[]=b`, so a client with a mocked transport could pass unit tests while real requests fail with a 422.

## Key elements
- `originalAdapter`: the instance's adapter, saved at module load and restored in `afterEach` so the stub doesn't leak between tests.
- `urlOf(call)`: replaces `instance.defaults.adapter` with a stub that records `instance.getUri(config)` and returns a canned 200 response (`{ items: [] }`). It runs `call()` and resolves with the captured URL.
- Test `an array query parameter` → "repeats the key, without brackets…": calls `instance.get('/notes', { params: { id: ['a', 'b'] } })`. It expects the URL to contain `/notes?id=a&id=b` and not to contain `%5B`, the encoded `[`.

## Relationships
- No graph neighbors are listed, so no dependency-graph interactions are recorded.
- In its source, it imports `instance` (the shared axios instance, with its default configuration and params serializer, no overrides) from `@/infrastructure/http/client.ts`. It also imports the `InternalAxiosRequestConfig` type from `axios`.

## Notes
- Only the transport adapter is faked. The real instance and its defaults are exercised.
- It uses a plain `get` with literal `params` instead of a generated client call, because no generated call at this tier declares an array parameter. The serializer under test therefore belongs to the instance, not to any operation.
- The URL is read from the request axios hands the adapter, via `getUri`, not from a real network call.
