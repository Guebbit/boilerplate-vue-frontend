---
source: tests/support/unit/knobs.ts
source_sha256: 7beb0e1f279e212509a7be1fe316d38f3c733a3da9a96f45e8b68a041b4aa535
context_sha256: f78ed608ae14aacbb63ca0e33ad0e538827b444766542cff63909f484d1889f5
generated_at: 2026-12-19T04:36:39.159622+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/knobs.ts

## Purpose
Defines environment-driven "depth knobs" that control how hard the generative unit specs push, such as how many cases a property test runs. It is a fork of the paired backend's knobs file and is not kept in sync with it. Lowering a knob changes what a spec asks, never what the code under test answers. Nothing under `src/` reads these values.

## Key elements
- `countKnob(name, fallback, minimum)` reads an environment variable and returns a count.
  - The value is trimmed and parsed with `Number`.
  - If it is a positive integer, the result is `Math.max(minimum, parsed)`. The floor stops a value from making the spec vacuous.
  - Otherwise, including typos and nonsense, it returns `fallback`.
- `PROPERTY_RUNS` is the number of cases per fast-check property. It reads `TEST_PROPERTY_RUNS` with a default of 200 and a floor of 10.

## Relationships
- `tests/support/unit/setup.ts` is its graph neighbor in `tests/support/unit/`. This file doesn't import it.

## Notes
- Values are read from `process.env`. `vitest.config.ts` fills `process.env` from `.env` for an allowlist of exactly these knob names, because a worker only sees `process.env`.
- The shell wins over `.env`.
- Any new knob must be added to that allowlist. Otherwise a value in `.env` will not reach the worker.
- The default of 200 is modest because the unit gate runs on the pre-commit path. Raise it to hunt for bugs.
- A value of 0, a negative number, a non-integer or a non-numeric string falls back to the default. A valid value below the minimum is raised to the minimum.
