---
source: tests/unit/scripts/e2e/step-prefix.spec.ts
source_sha256: ad66ad36bf489446393347e42f5fdca0d780636eebe0d27c409edae0a38dd6b4
context_sha256: 316b950ea106aaa15746fd050cccecafed28019df04cc6ac3d66898729298219
generated_at: 2026-12-14T12:35:51.091286+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/step-prefix.spec.ts

## Purpose
Vitest unit tests for `prefixWithStep` from `scripts/e2e/step-prefix.ts`. That helper adds a line naming the current journey step to a failure message, so a failure shows which step it happened in.

## Key elements
- `describe('prefixWithStep')` has three cases:
  - **Prefix format:** with a step, the result is `[step: <step>]` on the first line and the original message on the next line. For example, `[step: pays with the declined card]\nExpected to find element`.
  - **No step yet:** if the step is `undefined`, the message comes back unchanged.
  - **Idempotence:** if the message already carries a prefix, a second call with a different step returns it unchanged. The test calls `prefixWithStep('boom', 'a')` and then `prefixWithStep(once, 'b')`, and the result equals `once`. This covers the case where the event fires again for the same error.

## Relationships
- Imports `prefixWithStep` from `scripts/e2e/step-prefix.ts` (via `../../../../scripts/e2e/step-prefix`) and tests only that function.

## Notes
- The tests pin the exact output format, `[step: ...]` followed by a newline. Changing that format means updating these assertions.
