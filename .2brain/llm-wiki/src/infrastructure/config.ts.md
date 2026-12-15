---
source: src/infrastructure/config.ts
source_sha256: dcdce1df73e416271aeafc42b1459aba8ba053908b612fb28a9ff99a14567dd1
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T09:55:42.750186+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/config.ts

## Purpose
Loads the backend's public (pre-sign-in) configuration once from `GET /config` and holds it in a module-level Vue ref. The config covers the session mode (`session`), OAuth providers (`oauthProviders`), the antibot challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). It replaces three separate calls with one shared request. It deliberately reads nothing owned by the removable shop module, because `GET /shop` is that module's own call.

## Key elements
- `publicConfig` — read-only view of the loaded `Config`. It is `undefined` until `loadConfig` has resolved.
- `loadConfig()` — returns a `Promise<Config | undefined>`. It caches the in-flight or settled promise, so concurrent and repeated callers share one request. It never rejects.
- `resetConfig()` — clears the stored value and the cached promise. It exists for tests, which share this module's state across cases.

## Relationships
- Calls `getConfig` from `@api` to fetch the data, and uses the `Config` type from `@types`.
- Uses `logger` from `src/infrastructure/utils/logger.ts` to log `[Config] Could not read the public config:` on failure.
- Per its doc comment, the account credential store (`loadSessionMode`), the OAuth buttons, the human check and the cookie table all read through `loadConfig`.

## Notes
- On failure, `loadConfig` logs the error, clears the cached promise and returns `undefined`. The next call retries. The code comment's reasoning is that the endpoint is public, so a failure is the network's and not a refusal.
- Because state lives at module level, it is shared per tab, and tests must call `resetConfig()` between cases.
- A successful load is cached for the life of the module. There is no refresh path other than `resetConfig()`.
