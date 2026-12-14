---
source: tests/unit/scripts/e2e/step-prefix.spec.ts
source_sha256: ad66ad36bf489446393347e42f5fdca0d780636eebe0d27c409edae0a38dd6b4
context_sha256: 316b950ea106aaa15746fd050cccecafed28019df04cc6ac3d66898729298219
generated_at: 2026-12-14T09:19:43.386478+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/step-prefix.spec.ts

## Purpose
Vitest unit tests for `prefixWithStep`, the helper in `scripts/e2e/step-prefix.ts` that tags an e2e journey failure message with the step it occurred in. The tests pin down the output format and its edge cases.

## Key elements
- `describe('prefixWithStep')` with three cases:
  - **Prefix format:** with a step name, the result is `[step: <step>]` on the first line and the original message on the next line (e.g. `'[step: pays with the declined card]\nExpected to find element'`).
  - **No step yet:** if the step is `undefined`, the message is returned unchanged.
  - **Idempotence:** if the message has already been prefixed, calling again with a different step returns it unchanged. This covers the case where the event fires again for the same error.

## Relationships
- Imports `prefixWithStep` from `scripts/e2e/step-prefix.ts` (the only unit under test) via the relative path `../../../../scripts/e2e/step-prefix`.

## Notes
- The tests only show that an already-prefixed message is not prefixed again. The first step recorded stays, and a later step (`'b'` in the test) is ignored.
- The tests don't show how "already prefixed" is detected. They only check the result for a message that was itself produced by `prefixWithStep`.
