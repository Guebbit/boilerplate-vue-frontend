---
source: tests/unit/infrastructure/http/array-parameters.spec.ts
generated_at: 2026-12-19T04:39:45.926751+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/array-parameters.spec.ts

## Purpose
Unit test that checks how the shared axios instance serializes array query parameters. The API contract declares `?id=a&id=b` (`style: form, explode: true`), and the backend rejects other forms as unknown fields. axios' default is `?id[]=a&id[]=b`, which would produce a 422 against the real backend. A mocked transport would not catch this, so the test inspects the URL axios builds.

## Key elements
- `originalAdapter`: the instance's adapter at load time, saved so it can be restored.
- `afterEach` hook: restores `instance.defaults.adapter` after every test.
- `urlOf(call)`: replaces the instance's adapter with a stub. The stub records `instance.getUri(config)` and resolves a canned 200 response (`{ items: [] }`). It runs the call and returns the recorded URL.
- Test `'an array query parameter'` / "repeats the key, without brackets…": calls `instance.get('/notes', { params: { id: ['a', 'b'] } })`. It expects the URL to contain `/notes?id=a&id=b` and not to contain `%5B`, the encoded `[`.

## Relationships
- The graph lists no neighbors for this file.
- It imports `instance` from `@/infrastructure/http/client.ts`, the shared axios instance with its real defaults, including the param serializer under test.
- It imports the `InternalAxiosRequestConfig` type from `axios`.
- It uses vitest (`describe`, `it`, `expect`, `afterEach`).

## Notes
- Only the adapter is faked. The instance and its serializer are real.
- No generated client call in this tier declares an array parameter. The test therefore uses a plain `get` with a literal `params`, so it tests the instance's serializer and not any one operation's.
- The adapter is replaced on `instance.defaults`, which is shared state. The `afterEach` restore keeps other tests unaffected.
