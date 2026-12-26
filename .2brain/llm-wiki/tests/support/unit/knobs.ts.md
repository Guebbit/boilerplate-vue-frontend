---
source: tests/support/unit/knobs.ts
source_sha256: 7beb0e1f279e212509a7be1fe316d38f3c733a3da9a96f45e8b68a041b4aa535
context_sha256: 97386699b856b71a0e8cb2a47198299fb147a5d8a68e741d3f3b5ee45b82ce97
generated_at: 2026-12-24T23:48:38.921435+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/knobs.ts

## Purpose
Defines the environment-driven "depth knobs" that control how hard the generative (property-based) unit specs push. It is a fork of the paired backend's `tests/support/knobs.ts`, not kept in step with it. Lowering a knob changes how much a spec asks, never what the code under test answers. Nothing under `src/` reads these values.

## Key elements
- `countKnob(name, fallback, minimum)`: reads an environment variable from `process.env` and returns a count.
  - The value is trimmed and parsed with `Number`. If it is a positive integer, the result is `Math.max(minimum, parsed)`.
  - If the variable is unset or unparseable, the result is `fallback`. A typo therefore gives the default, not zero cases.
  - The `minimum` floor keeps a spec from becoming vacuous.
- `PROPERTY_RUNS`: the number of cases per fast-check property. It is `countKnob('TEST_PROPERTY_RUNS', 200, 10)`, so the default is 200 and the floor is 10. The default is modest because the unit gate runs on the pre-commit path. Raise it to hunt for failures.

## Relationships
- `src/modules/users/tests/schemas.property.spec.ts`: a property spec that is a neighbor of this file in the dependency graph. It is the kind of generative spec these knobs are meant for.
- `tests/support/unit/setup.ts`: a neighbor in the dependency graph, alongside this file in the unit-test support directory.

## Notes
- The file's comments say `vitest.config.ts` fills `process.env` from `.env` for an allowlist of exactly these knob names, because a worker only sees `process.env`. A new knob must be added to that allowlist to be picked up from `.env`.
- A value set in the shell takes precedence over `.env`.
- Zero, negative, fractional and non-numeric values count as unset and give the fallback. Values below `minimum` are raised to it.
