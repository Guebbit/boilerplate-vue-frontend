---
source: tests/support/unit/knobs.ts
generated_at: 2026-12-14T12:05:22.655254+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/knobs.ts

## Purpose
Defines the environment-driven "depth knobs" that set how hard the generative (property-based) unit specs push. A knob changes how many cases a spec asks for, not what the code under test returns. Nothing under `src/` reads these values. It is a fork of the paired backend's `tests/support/knobs.ts` and is not kept in step with it.

## Key elements
- `countKnob(name, fallback, minimum)`: reads `process.env[name]` (trimmed) and parses it as a number.
  - A positive integer is returned as `Math.max(minimum, parsed)`.
  - Anything else (unset, non-numeric, zero, negative, fractional) returns `fallback`. A typo therefore gives the default, not zero cases.
  - The `minimum` floor keeps a low value from making the spec vacuous.
- `PROPERTY_RUNS`: the number of cases per fast-check property. It is `countKnob('TEST_PROPERTY_RUNS', 200, 10)`, so the default is 200 and the floor is 10. The default is modest because the unit gate runs on the pre-commit path. Raise it when hunting for bugs.

## Relationships
- `src/modules/users/tests/schemas.property.spec.ts` is a generative spec and a consumer of these knobs. It takes its run count from here.
- `tests/support/unit/setup.ts` is a neighbor in the unit-test support layer.

## Notes
- Per the module doc, `.env` values reach the workers only for an allowlist of exactly these knob names, so a new knob's name must be added to that allowlist (configured in `vitest.config.ts`).
- The shell environment takes precedence over `.env`.
- The value is read once, when the module is imported.
