---
source: scripts/e2e/antibot-backend.ts
source_sha256: 99246f86ea2b9812338edb2c31b2ea5ee45f98e92f378b7870a3bb7631e09aa2
context_sha256: 3bb7526cd2ae2b2f250c0fa1df3514ff39636bac141d36215a9ab90bfc12c5cb
generated_at: 2026-12-14T07:46:32.240435+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/antibot-backend.ts

## Purpose
Defines the configuration for the "antibot" variant of the demo backend: the same demo backend, but with its human-challenge provider switched on. It uses `altcha`, a self-hosted proof-of-work provider, so no vendor or network is needed. The file exists so every place that boots an antibot backend uses identical settings.

## Key elements
- `ANTIBOT_BACKEND_ENV` — read-only record of environment variables that enable the provider:
  - `NODE_ANTIBOT_PROVIDER: 'altcha'`
  - `NODE_ANTIBOT_ALTCHA_SECRET` — a fixed secret, required when `altcha` is selected. It guards nothing, since the backend is a throwaway one on loopback.
  - `NODE_ANTIBOT_ALTCHA_COST: '1000'` — PBKDF2 iterations, far below the 100000 default, so a solve takes milliseconds.
  - `NODE_AUTH_RATE_LIMIT_MAX: '6'` — failed logins allowed per account per window. This is not a provider setting.
- `ANTIBOT_FLAG` — the string `'--antibot'`, the argument `run-backend.ts` accepts to boot with this environment.
- `wantsAntibotBackend(argv)` — returns whether `argv` (the arguments after the script name) includes `ANTIBOT_FLAG`.

## Relationships
- `scripts/demo/run-backend.ts` — the single-process `backend:demo --antibot` entry point. It takes `ANTIBOT_FLAG` and uses the environment defined here.
- `scripts/e2e/run-shards.ts` — the demo shard uses this environment to boot its backend.
- `tests/unit/scripts/e2e/antibot-backend.spec.ts` — the unit spec for this module.
- The live workflow's antibot matrix entry also uses this configuration. That file is not among the graph neighbors.

## Notes
- The login check engages once half of the rate-limit budget is spent. With a limit of 6, that is after three failures, so the fourth attempt carries the check. The `AC18` journey leaves the account at that point.
- The run's other backends raise `NODE_AUTH_RATE_LIMIT_MAX` far past reach, and the live workflow uses its own value for them. This value is pinned small so a journey can reach the login check in a few wrong passwords.
- The `NODE_ANTIBOT_*` variables are documented in `.env-example` under "Anti-automation — rung 4".
