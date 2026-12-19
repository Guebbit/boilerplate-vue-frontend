---
source: tests/unit/infrastructure/http/orval-mutator.spec.ts
source_sha256: d90c935b62b9e0f3f0b16c1b9d14049853a546b45dc610065152323adcdaafa8
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-19T04:41:34.977386+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/orval-mutator.spec.ts

## Purpose
Unit spec for the header and option merge inside `orvalMutator` (`src/infrastructure/http/index.ts`). No other spec exercises it directly. Other specs either mock `orvalMutator` or drive it through MSW, and none pass it both a generated `config` and a caller `options` with overlapping header keys. The spec proves that `config` wins over `options`. The antibot token and the upload progress path both depend on that precedence.

## Key elements
- `okResponse(data)`: builds a minimal `AxiosResponse` with status 200. Only `.data` matters, because `orvalMutator` reads only that. The `config` field is a stub made with `asStub<InternalAxiosRequestConfig>({})`.
- `vi.spyOn(instance, 'request')`: each test mocks the axios `instance.request` from `src/infrastructure/http/client.ts`. The tests inspect the config `orvalMutator` builds, not a real network call.
- Test cases in `describe('orvalMutator')`:
  - Headers from the generated config and from the caller options are both kept (`X-Generated` and `X-Caller-Option`).
  - For the same key (`Content-Type`), the config value (`application/json`) beats the option value (`multipart/form-data`).
  - Non-header options such as `timeout` are merged with the config. `url` comes from the config, and `timeout: 1000` comes from the options.
  - It resolves with the unwrapped response body (`{ id: 'p1' }`), not the whole axios response.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to fake the `config` field in `okResponse`.

## Notes
- The subject under test (`orvalMutator`) and the spied `instance` are imported through the `@/infrastructure/http/` alias, from `index.ts` and `client.ts`.
- Each test returns its promise chain instead of using `async`/`await`.
- The spies are created inside each test. This file has no `vi.restoreAllMocks` or `afterEach` hook. Any mock reset would come from the Vitest config, which isn't visible here.
- Assertions use `toMatchObject` on `sent?.headers`, so extra headers don't fail them.
- The third test passes an `AbortController` signal but doesn't assert on it. It only checks `url` and `timeout`.
