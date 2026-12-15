---
source: src/modules/antibot/challenge.ts
source_sha256: 53b74dc335a6f3ec1ddd80117047857726f4a005265c4fbac6303ff4c141fc49
context_sha256: cb5945232d23bebd0de07fc4304d4d487854577eb343e601ba5c6f220b6fc987
generated_at: 2026-12-14T10:36:23.582257+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/challenge.ts

## Purpose
A thin wrapper that exposes the antibot API's challenge call to `HumanCheck.vue`. Vue files are barred from importing `@api` directly (`no-restricted-imports`), so this module holds the call on their behalf.

## Key elements
- `fetchAntibotChallenge()`: calls `getAntibotChallenge()` from `@api` and returns the result. It returns a fresh ALTCHA challenge for the widget to solve.

## Relationships
- `src/modules/antibot/components/HumanCheck.vue`: the consumer. It calls `fetchAntibotChallenge` rather than importing `@api`.
- `src/modules/antibot/index.ts`: a sibling in the antibot module. The file content doesn't show how the two are linked.
- `src/modules/antibot/tests/challenge.spec.ts` and `src/modules/antibot/tests/human-check.spec.ts`: the specs that cover this wrapper and the component that uses it.

## Notes
- Only call this once `fetchAntibotConfig` reports the `altcha` provider. Every other provider returns a 404 from this endpoint.
