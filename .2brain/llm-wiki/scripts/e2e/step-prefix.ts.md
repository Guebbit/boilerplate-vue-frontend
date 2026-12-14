---
source: scripts/e2e/step-prefix.ts
source_sha256: 28e4e88be1474a43b0bd9ac8ed85087f1ea4d777ad41dd4ecdc9132ad8a72a82
context_sha256: 008ea886b11908902174fa2f82899c6885277bd5fd35ceb17fc7921228d3fa8d
generated_at: 2026-12-14T07:50:11.167461+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/step-prefix.ts

## Purpose
Defines how a `cy.step()` name is attached to a failure message: as a `[step: <name>]` prefix on the first line. It is kept pure (no Cypress dependency) so it can be unit tested. The `fail` event that calls it can't be asserted on from inside a spec, because a global handler that rethrows also ends the test.

## Key elements
- `prefixWithStep(message, step)`: returns `message` prefixed with `[step: <step>]` and a newline.
  - It returns the message unchanged if `step` is `undefined` (the test hasn't reached its first `cy.step()`).
  - It also returns the message unchanged if the message already starts with the marker, so the prefix is applied only once.
- `STEP_MARKER` (module-private, `'[step: '`): the marker every prefixed message starts with. It is also how a second pass recognizes an already-prefixed message.

## Relationships
- `tests/support/e2e/journey.ts` is a graph neighbor of this file.
- `tests/unit/scripts/e2e/step-prefix.spec.ts` is the unit spec for `prefixWithStep`.

## Notes
- The "already prefixed" check is a simple `startsWith` on the marker. Messages that begin with `[step: ` for other reasons are left untouched.
- The prefix goes on its own first line, and the original message follows after a newline.
