---
source: tests/unit/infrastructure/http/orval-mutator.spec.ts
source_sha256: d90c935b62b9e0f3f0b16c1b9d14049853a546b45dc610065152323adcdaafa8
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T23:54:26.777407+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/orval-mutator.spec.ts

## Purpose
Unit spec for the header and option merge inside `orvalMutator` (`src/infrastructure/http/index.ts`). No other spec exercises it directly. Others either mock `orvalMutator` or run it through MSW without passing both a generated `config` and a caller `options` with overlapping headers. This spec shows that `config` takes precedence over `options`. The antibot token and the upload progress path both rely on that precedence.

## Key elements
- `okResponse(data)`: builds a minimal `AxiosResponse` stub with status 200. `orvalMutator` reads only `.data` from it.
- `vi.spyOn(instance, 'request')`: each test mocks the axios `instance.request` and inspects `request.mock.calls[0][0]`. The tests check the config object `orvalMutator` builds, not any network call.
- Tests in `describe('orvalMutator')`:
  - Keeps the caller's option headers alongside the generated config's headers (`X-Generated` and `X-Caller-Option` are both present).
  - For the same key (`Content-Type`), the config header (`application/json`) wins over the option header (`multipart/form-data`).
  - Merges non-header options and config: `url` comes from config, and `timeout: 1000` and `signal` come from options.
  - Resolves with the unwrapped response body (`{ id: 'p1' }`), not the whole axios response.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which builds the empty `InternalAxiosRequestConfig` stub inside `okResponse`.
- The spec also imports `instance` (the object spied on) and `orvalMutator` (the code under test) from the HTTP infrastructure module, via `@/infrastructure/http/client.ts` and `@/infrastructure/http/index.ts`.

## Notes
- Each test calls `vi.spyOn` itself. The file has no restore or reset hooks. It relies on the project's Vitest config for mock cleanup, and the file doesn't show whether that is set.
- The tests return promises (`.then` or `expect(...).resolves`) instead of using `async/await`.
