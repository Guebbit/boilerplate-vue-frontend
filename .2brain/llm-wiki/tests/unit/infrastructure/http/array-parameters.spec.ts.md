---
source: tests/unit/infrastructure/http/array-parameters.spec.ts
generated_at: 2026-12-19T06:36:42.726286+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/array-parameters.spec.ts

## Purpose
A Vitest unit test checking that an array query parameter is serialized the way the API contract declares it. The contract says `?id=a&id=b` (`style: form, explode: true`), and the backend rejects anything else as an unknown field. axios' default is `?id[]=a&id[]=b`. A client that mocks the whole transport would pass its tests and still produce a 422 against the real backend. This test therefore uses the real generated client and the real axios instance, and replaces only the adapter.

## Key elements
- `originalAdapter`: the shared instance's `defaults.adapter`, saved at module load.
- `afterEach` hook: restores `instance.defaults.adapter` to `originalAdapter` after each test.
- `urlOf(call)`: a helper that installs a capturing adapter on the instance. The adapter records `instance.getUri(config)` and resolves with a stub 200 response (`{ items: [] }`). The helper runs `call()` and resolves with the captured URL.
- Test `an array query parameter`: calls `listUsers({ id: ['a', 'b'] })` through `urlOf`. It expects the URL to contain `/users?id=a&id=b` and not to contain `%5B`, the encoded `[`.

## Relationships
- The graph lists no neighbors for this file. It is a standalone test.
- It imports `listUsers` from `@api`, the generated client, as the real code under test.
- It imports `instance` from `@/infrastructure/http/client.ts`, the shared axios instance, and temporarily swaps that instance's adapter.
- It imports `InternalAxiosRequestConfig` as a type from `axios`.

## Notes
- The first line, `// requires-module: users`, marks the test as depending on the `users` module. The file doesn't say how that marker is consumed.
- The test captures the URL at the adapter boundary, so no network request is made.
- Because the adapter is swapped on a shared instance, the `afterEach` restore is needed to avoid leaking the stub into other tests.
