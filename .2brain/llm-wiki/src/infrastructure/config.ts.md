---
source: src/infrastructure/config.ts
source_sha256: dcdce1df73e416271aeafc42b1459aba8ba053908b612fb28a9ff99a14567dd1
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:07:42.790758+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/config.ts

## Purpose
Loads the backend's public (pre-login) configuration from `GET /config` once per tab and holds it in a module-level Vue ref. It covers session handling (`session`), OAuth providers (`oauthProviders`), the human challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). Every reader shares a single request through `loadConfig`. Shop data is not part of it: `GET /shop` belongs to the `shop` module.

## Key elements
- `publicConfig`: a read-only view of the config ref. It is `undefined` until `loadConfig` has resolved.
- `loadConfig()`: returns `Promise<Config | undefined>`.
  - It calls `getConfig()` from `@api` on the first call and caches the promise, so concurrent and repeated callers share one request.
  - On success it stores the response in the ref.
  - On failure it logs an error, clears the cached promise so the next call retries, and resolves `undefined`. It never rejects.
- `resetConfig()`: clears both the stored value and the cached promise. It exists for tests, which share this module's state across cases.

## Relationships
- `src/infrastructure/utils/logger.ts`: provides the `logger` that `loadConfig` uses to log failed config loads.
- It also depends on `getConfig` from `@api` and the `Config` type from `@types`.
- Per its doc comment, its consumers are the account credential store (`loadSessionMode`), the OAuth buttons, the human check and the cookie table.

## Notes
- Failures are retried on the next call because the endpoint is public, so a failure is treated as a network problem rather than a refusal.
- Only successful loads are cached. A failed load clears `loading`, so later callers issue a new request.
- Callers must handle an `undefined` result, and `publicConfig` stays empty until a load succeeds.
