---
source: src/infrastructure/http/passive.ts
source_sha256: 3e1888099269b98171d6174311d91c150216f5ecb020836c7bdcae2504f2e37f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:09:55.790837+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/passive.ts

## Purpose
Provides the per-call axios config that marks a request as passive, meaning it was not made by the person acting. The server counts every other request as activity for the staff idle clock. Reads the app makes on its own (token refresh, abilities re-read, notifications sync) must carry this header. Otherwise an unattended staff tab would never idle out.

## Key elements
- `SESSION_PASSIVE_HEADER` is the constant `'Session-Passive'`. This is the header name the paired backend's session guard reads (`src/app/guards/authentications.ts` in the backend).
- `asPassive(options?)` takes optional `AxiosRequestConfig` overrides and returns a shallow copy with `Session-Passive: 'true'` added to `headers`. Any headers already set in `options` are kept.

## Relationships
No graph neighbors are listed. The file imports only the `AxiosRequestConfig` type from `axios`. Its header contract is with the paired backend's session guard.

## Notes
- The merge is shallow. `options` is spread, and `headers` is rebuilt with a spread of `options.headers` plus the passive header. If the caller already set `Session-Passive`, it is overwritten with `'true'`.
- Spreading `headers` carries over only the object's own enumerable entries. An ESLint disable comment says this is what `AxiosHeaders` exposes and that `orvalMutator` merges headers the same way.
- Callers must opt in per request. Any call that does not use `asPassive` counts as user activity.
