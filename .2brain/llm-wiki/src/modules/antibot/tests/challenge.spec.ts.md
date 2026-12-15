---
source: src/modules/antibot/tests/challenge.spec.ts
source_sha256: 858e0416c20e5a30b4af87d6175d73ce6730bf90439662090ec942f272025dd8
context_sha256: 853c9e769233f8065c0591c628b52da798418653e8d8f4ee62c013ceaca8fda0
generated_at: 2026-12-14T10:37:26.603284+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/challenge.spec.ts

## Purpose
A Vitest spec that checks `fetchAntibotChallenge` reaches the network edge: it issues a `GET` to `/antibot/challenge` and returns the parsed JSON. Its module doc says `human-check.spec.ts` mocks this function away, so this is the one place that proves the widget's call actually hits that endpoint.

## Key elements
- `describe('fetchAntibotChallenge')`: the single suite, with one test, "fetches the challenge from GET /antibot/challenge".
- Test body:
  - Builds a sample `challenge` object. `parameters` has `algorithm: 'PBKDF2/SHA-256'`, `nonce`, `salt`, `cost: 1`, `keyLength: 32` and `keyPrefix`. The object also has a top-level `signature`.
  - Registers a per-test MSW handler for `*/antibot/challenge` that responds with the sample challenge as JSON.
  - Asserts `fetchAntibotChallenge()` resolves to a value `toEqual` the sample challenge. The promise is returned, not awaited.

## Relationships
- `src/modules/antibot/challenge.ts`: the module under test. The spec imports `fetchAntibotChallenge` from it.
- `tests/support/unit/msw-server.ts`: supplies the shared MSW `server`. The spec adds a per-test handler to it.

## Notes
- The handler matches any origin because the URL pattern is `*/antibot/challenge`.
- The test checks the endpoint and the response round-trip only. It does not check the challenge's parameter values or any solving logic.
