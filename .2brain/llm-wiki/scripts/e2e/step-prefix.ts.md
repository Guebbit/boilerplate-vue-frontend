---
source: scripts/e2e/step-prefix.ts
source_sha256: 28e4e88be1474a43b0bd9ac8ed85087f1ea4d777ad41dd4ecdc9132ad8a72a82
context_sha256: 008ea886b11908902174fa2f82899c6885277bd5fd35ceb17fc7921228d3fa8d
generated_at: 2026-12-14T09:37:59.021049+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/step-prefix.ts

## Purpose
Defines how a `cy.step()` name is attached to a failure message: as a `[step: <name>]` prefix on the first line. It is kept pure (no Cypress dependency) so it can be unit-tested. The Cypress `fail` event that calls it can't be asserted on from inside a spec, because a global handler that rethrows also ends the test.

## Key elements
- `prefixWithStep(message, step)` — exported function. Returns `message` unchanged if `step` is `undefined` or the message already starts with the marker. Otherwise returns `[step: <step>]\n<message>`.
- `STEP_MARKER` — private constant `'[step: '`. It is the prefix every prefixed message starts with, and it is how a second pass recognizes a message that is already prefixed.

## Relationships
- `tests/support/e2e/journey.ts` is a graph neighbor of this file. The file's own text doesn't show how that file uses it.
- `tests/unit/scripts/e2e/step-prefix.spec.ts` is the unit spec for this pure function, which is what the module's design enables.

## Notes
- Idempotent: running a message through `prefixWithStep` twice prefixes it only once.
- `step` is `undefined` before the test's first `cy.step()`. In that case the message passes through untouched.
- The idempotence check only tests that the message starts with `[step: `. It doesn't compare step names, so a message already prefixed with a different step keeps its original prefix.
