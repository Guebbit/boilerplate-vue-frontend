---
source: tests/support/unit/knobs.ts
generated_at: 2026-12-15T05:27:03.141100+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/knobs.ts

## Purpose
Defines environment-driven "depth knobs" that control how hard the generative (property-based) unit specs push. It is a fork of the paired backend's `tests/support/knobs.ts` and is not kept in sync with it. Lowering a knob changes what a spec asks, never what the code under test answers, and nothing under `src/` reads these values.

## Key elements
- `countKnob(name, fallback, minimum)`: reads `process.env[name]`, trims it, and parses it as a number.
  - If the value is a positive integer, it returns `Math.max(minimum, parsed)`.
  - Otherwise (unset, a typo, zero, negative, or non-integer) it returns `fallback`.
  - The `minimum` floor keeps a spec from becoming vacuous.
- `PROPERTY_RUNS`: the number of cases per fast-check property, set by `TEST_PROPERTY_RUNS`. The default is 200 and the floor is 10. The default stays modest because the unit gate runs on the pre-commit path. Raise it to hunt for bugs.

## Relationships
- Neighbor `tests/support/unit/setup.ts` sits in the same unit-support folder. This file's content shows no direct interaction with it.

## Notes
- The module doc says `vitest.config.ts` fills `process.env` from `.env` for an allowlist of exactly these knob names, because workers only see `process.env`. A new knob must be on that allowlist to be read from `.env`.
- A shell-set environment variable overrides `.env`.
- Unparseable input falls back to the default instead of producing zero cases.
- An explicit value below `minimum` is raised to `minimum`. The fallback is returned as-is and is not clamped.
