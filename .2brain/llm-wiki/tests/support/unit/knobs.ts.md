---
source: tests/support/unit/knobs.ts
generated_at: 2026-12-19T06:32:07.363094+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/knobs.ts

## Purpose
Defines environment-driven "depth knobs" that control how hard the generative (property-based) unit specs push. It is a fork of the backend's paired `tests/support/knobs.ts` and is not kept in sync with it. Turning a knob down changes what a spec asks, not what the code under test answers. Nothing under `src/` reads these values.

## Key elements
- `countKnob(name, fallback, minimum)`: reads `process.env[name]`, trims it, and parses it as a number. A positive integer is returned as `Math.max(minimum, parsed)`. Anything else (unset, nonsense, zero, negative, non-integer) returns `fallback`. The floor keeps a spec from becoming vacuous.
- `PROPERTY_RUNS`: the number of cases per fast-check property. It reads `TEST_PROPERTY_RUNS`, with a default of 200 and a floor of 10.

## Relationships
- `src/modules/users/tests/schemas.property.spec.ts` is a property-based spec, so it is the kind of consumer these knobs exist for.
- `tests/support/unit/setup.ts` is a neighbor in the same support folder.

## Notes
- The file's doc comment says `vitest.config.ts` fills `process.env` from `.env` for an allowlist of exactly these variable names, because workers only see `process.env`. A new knob's variable name must therefore be on that allowlist for a `.env` value to reach the workers.
- A value set in the shell takes precedence over `.env`.
- A typo or invalid value silently falls back to the default. It does not produce zero cases.
- The default of 200 runs is modest because the unit gate runs on the pre-commit path. Raise it when hunting for bugs.
