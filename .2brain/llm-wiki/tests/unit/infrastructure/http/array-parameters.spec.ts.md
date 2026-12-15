---
source: tests/unit/infrastructure/http/array-parameters.spec.ts
generated_at: 2026-12-14T12:17:41.270443+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/array-parameters.spec.ts

## Purpose
A unit test that checks an array query parameter is serialized the way the API contract declares it (`?id=a&id=b`, `style: form, explode: true`). The backend rejects any other form as an unknown field. axios defaults to `?id[]=a&id[]=b`, so a client that mocks the transport would pass its unit tests and still fail with a 422 against the real backend. The test therefore runs the real generated client and the real axios instance, and replaces only the adapter.

## Key elements
- `originalAdapter`: the shared instance's `defaults.adapter`, saved at module load.
- `afterEach` hook: restores `instance.defaults.adapter` to `originalAdapter` after each test.
- `urlOf(call)`: a helper that installs a fake adapter on `instance.defaults`. The adapter records `instance.getUri(config)` and resolves a stub 200 response with `{ items: [] }`. `urlOf` runs the given call and resolves with the captured URL.
- Test `an array query parameter`: calls `listUsers({ id: ['a', 'b'] })` through `urlOf`. It expects the URL to contain `/users?id=a&id=b` and not to contain `%5B`, the encoded bracket.

## Relationships
This file has no graph neighbors. It imports `listUsers` from `@api` (the generated client call under test) and `instance` from `@/infrastructure/http/client.ts` (the shared axios instance, whose real defaults, including its param serialization, determine the URL). It also uses `vitest` as the test runner and `InternalAxiosRequestConfig` from `axios` to type the adapter.

## Notes
- The file starts with a `// requires-module: users` marker comment. It appears to tie the test to the `users` module, but the file doesn't show how that marker is used.
- The header comment sets the test's scope. The generated client and the axios defaults are real, and only the adapter is a double.
- Nothing is sent over the network. The test reads the URL from the config axios passes to the adapter.
