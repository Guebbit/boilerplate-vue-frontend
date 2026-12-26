---
source: tests/unit/infrastructure/http/array-parameters.spec.ts
source_sha256: a34221edaa6efde9aec1748e0875ba98403c8110909dff4d554d5093d16e473c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:28:17.726171+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/array-parameters.spec.ts

## Purpose
A unit test that checks how the shared axios instance serializes array query parameters. The contract declares `style: form, explode: true`, so the URL must be `?id=a&id=b`. Axios' default is `?id[]=a&id[]=b`, which the backend rejects as an unknown field (422). A client with a mocked transport would pass its tests and still fail against the real backend, so this test exercises the real instance.

## Key elements
- `originalAdapter`: the instance's adapter, saved at module load. An `afterEach` hook restores it after each test.
- `urlOf(call)`: replaces `instance.defaults.adapter` with a stub. The stub records `instance.getUri(config)` and resolves a canned 200 response with `{ items: [] }`. The helper runs `call()` and resolves to the captured URL.
- Test `'an array query parameter'` → `'repeats the key, without brackets…'`: calls `instance.get('/notes', { params: { id: ['a', 'b'] } })`. It expects the URL to contain `/notes?id=a&id=b` and not to contain `%5B` (an encoded `[`).

## Relationships
This file has no neighbors in the dependency graph. It imports `instance`, the shared axios instance, from `@/infrastructure/http/client.ts` and tests its default configuration, including the params serializer. It also uses `InternalAxiosRequestConfig` from `axios` as a type only.

## Notes
- Only the adapter is faked. The instance's real defaults and serializer are used.
- The test makes a plain `get` with literal `params`, not a generated API call. No generated call at this tier declares an array parameter, so the serializer under test belongs to the instance, not to any operation.
- The adapter is swapped on the shared instance and restored in `afterEach`, so other tests are unaffected.
