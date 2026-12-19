---
source: tests/support/unit/contract-data.ts
source_sha256: 91f074fd353ce89da228498d8e9e4ee544ee846f7e81b6efaf35ef4760c93069
context_sha256: e56eab2ecfe154cc18d3623ba3f7aebdb97950d5e96ab119c4057a5f96ae3a40
generated_at: 2026-12-19T04:35:50.527938+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/contract-data.ts

## Purpose
A Zod 4 schema-driven test-data generator. It's a fork of the backend's contract-data helper and is not kept in sync with it. It is pointed at the generated REST Zod schemas. The form property specs use it to check that a form accepts every legal body and rejects each body that has exactly one broken field. It walks Zod 4's own definition introspection itself, because generator libraries lag behind Zod major versions.

## Key elements
- `validPayload(schema)`: returns a payload that satisfies the schema.
- `invalidPayloads(schema)`: returns payloads that each violate exactly one constraint. Its implementation is past the part of the file I could see.
- `resolveContractDataSeed()`: exported. Returns `RANDOM_DATA_SEED` if it is a finite number, otherwise a fresh random value.
- `createRandom` / `ensureSeeded`: a Mulberry32 PRNG. It is seeded once per process on first use, and the seed is logged with `console.log` so a failing run can be reproduced.
- `randomInt`, `randomAlpha`, `randomHex`, `randomWords`: primitives built on the shared PRNG.
- `definitionOf`: the single place that reads Zod's internal definition, via `asStub`.
- `isOptionalField` / `unwrapField`: handle `optional`, `default` and `nullable` wrappers. `isOptionalField` counts `optional` and `default`, but not `nullable`.
- `randomStringForFormat`: produces strings for the `email`, `url`, `datetime`, `uuid` and `guid` formats, and falls back to random words. Emails rotate through plain, plus-tagged, long-TLD and subdomain shapes.
- `satisfyPattern`: if a value fails a `regex` check, it substitutes a sample from `sampleForPattern`. It throws if no sample exists.
- `clampStringLength`: pads with `x` up to the minimum length, or truncates to the maximum length.
- `buildValue`: builds one valid value per Zod type. It handles string, number, boolean, literal, null, enum, array and object, and also unwraps optional/nullable.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to reach Zod's internal definition.
- `tests/support/unit/pattern-samples.ts`: supplies `sampleForPattern`, which `satisfyPattern` uses to find known-good values for regex constraints.
- `tests/unit/support/contract-data.spec.ts`: the unit spec for this module.
- `scripts/lighthouse/evaluate.ts`, `scripts/mutation/ci/cli.ts` and `tests/cross-cutting/module-map.spec.ts` are linked through the dependency graph. The visible part of the file doesn't show how they use it.

## Notes
- A missing pattern sample is a hard error by design. Ignoring a `pattern` would let `validPayload` emit an illegal value, and the resulting 422 would look like an endpoint bug. The fix is to add the pattern to `PATTERN_SAMPLES` in `tests/support/unit/pattern-samples.ts`.
- `default` fields are treated as omittable. Otherwise `invalidPayloads` would assert a "missing required field" 422 that the API can't return. `nullable` fields are still required to be present.
- Numbers are always whole, because the generated zod schema may drop an `integer` constraint that `openapi.yaml` declares. The range comes from the `greater_than` and `less_than` checks, and defaults to 0..1000 when they are absent.
- In `buildValue`, string values are generated, then clamped to length, then pattern-checked last, so clamping can't break a pattern match.
- Arrays always have at least one element.
- The seed is printed with `console.log` even where the logger is mocked.
