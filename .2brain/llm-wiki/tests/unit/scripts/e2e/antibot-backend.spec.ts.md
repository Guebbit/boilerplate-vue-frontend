---
source: tests/unit/scripts/e2e/antibot-backend.spec.ts
source_sha256: d431b25450f9cdafd245ffb75dcb96b39d89ad6b95d448a146f56ce323cec722
context_sha256: 1d607bb184f65fdc09fbfbfd3c7dea4dae1beb55d7d964755979cfe3991f17e3
generated_at: 2026-12-14T12:32:33.800814+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/antibot-backend.spec.ts

## Purpose
Vitest unit spec for `scripts/e2e/antibot-backend.ts`, which defines the one backend configuration an antibot e2e run boots. That configuration is needed in three places: the demo shard, `backend:demo --antibot`, and the live workflow's matrix entry. The workflow is YAML and cannot import the constant, so this spec reads it as text and checks that it matches the constant.

## Key elements
- **`REPO_ROOT`**: the repo root, resolved four levels above the spec file. It is used to locate the `e2e-live.yml` workflow file under the repo's workflows directory.
- **`describe('ANTIBOT_BACKEND_ENV')`**:
  - Checks that the provider is `altcha`, that a non-empty `NODE_ANTIBOT_ALTCHA_SECRET` is set, and that `NODE_ANTIBOT_ALTCHA_COST` is below the default of 100000. The cost has to be low enough for a spec to solve the challenge.
  - Checks that `NODE_AUTH_RATE_LIMIT_MAX` is at most 10. The login check engages at half the budget, so it must be reachable after a handful of wrong passwords.
  - Reads the `e2e-live.yml` workflow and checks that every `ANTIBOT_BACKEND_ENV` entry appears in it as `NAME: ${{ matrix.shard == 'antibot' && '<value>' || `. Any entries missing from the workflow fail the test.
- **`describe('wantsAntibotBackend')`**: checks that the function returns true when `ANTIBOT_FLAG` is present, alone or among other arguments, and false when it is absent or the list is empty.

## Relationships
- Imports `ANTIBOT_BACKEND_ENV`, `ANTIBOT_FLAG` and `wantsAntibotBackend` from `scripts/e2e/antibot-backend.ts`, and tests them.

## Notes
- The workflow check matches only the left side of the `&& '<value>' || ...` expression. What follows `||` is what every other matrix entry boots with, so it is not part of the constant.
- If `ANTIBOT_BACKEND_ENV` changes, the matching lines in the `e2e-live.yml` workflow must change too, or the third `ANTIBOT_BACKEND_ENV` test fails.
- The check is a textual substring match, so changes to quoting or spacing in the workflow expression will also cause a failure.
