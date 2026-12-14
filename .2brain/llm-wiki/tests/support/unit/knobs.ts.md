---
source: tests/support/unit/knobs.ts
generated_at: 2026-12-14T08:52:58.567750+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/knobs.ts

## Purpose
Defines the "depth knobs" that control how hard the generative (property-based) unit specs push. It is a fork of a paired backend `tests/support/knobs.ts` and is not kept in sync with it. Turning a knob down changes what a spec asks, never what the code under test answers, and nothing under `src/` reads these values.

## Key elements
- `countKnob(name, fallback, minimum)`: reads an environment variable (trimmed) and returns a positive integer count.
  - Unset, non-integer, zero or negative values fall back to `fallback`, so a typo gives the default rather than zero cases.
  - A valid value is floored at `minimum`, so a spec cannot become vacuous.
- `PROPERTY_RUNS`: the number of cases per fast-check property. It is read from `TEST_PROPERTY_RUNS`, with a default of 200 and a minimum of 10.

## Relationships
- `tests/support/unit/setup.ts` is the only listed neighbor. The file does not import it or reference it by name.

## Notes
- The shell environment takes precedence over `.env`.
- The file's header says `.env` values reach `process.env` only for an allowlist of exactly these variable names, because workers only see `process.env`. A new knob's variable name therefore needs to be on that allowlist to be read from `.env`.
- The default of 200 runs is deliberately modest because the unit gate runs on the pre-commit path. Raise `TEST_PROPERTY_RUNS` for deeper bug hunting.
- A value that overrides the default but is below the floor is clamped up to `minimum`. For example, `TEST_PROPERTY_RUNS=3` yields 10.
