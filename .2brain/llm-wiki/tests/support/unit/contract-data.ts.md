---
source: tests/support/unit/contract-data.ts
source_sha256: 91f074fd353ce89da228498d8e9e4ee544ee846f7e81b6efaf35ef4760c93069
context_sha256: 89a5f1016fed12c3f23bc06e48472d2333f5e0630261e5e9aecc531b90900d94
generated_at: 2026-12-14T12:03:18.721119+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/contract-data.ts

## Purpose
A Zod 4 schema-driven payload generator for tests. It is a fork of the backend's `contract-data.ts` (in the paired backend repository's `tests/support/`) and is not kept in sync with it. It is pointed at the generated Zod schemas under `contracts/rest.generated/`. The form property specs use it to check that a form accepts every legal body and rejects each body that has exactly one broken field. It walks Zod 4's `_zod.def` introspection itself, because the generator libraries lag behind Zod major versions.

## Key elements
- `validPayload(schema)` and `invalidPayloads(schema)` are the two entry points named in the module doc. The first returns a payload that satisfies the schema. The second returns payloads that each violate exactly one constraint. Their definitions are past the end of the visible content.
- `resolveContractDataSeed()` is exported. It returns `RANDOM_DATA_SEED` if that is a finite number, and otherwise a fresh random value.
- `createRandom(seed)` is a Mulberry32 PRNG. It is not cryptographic.
- `ensureSeeded()` picks the seed on first use and logs `[contract-data] seed=… (rerun with RANDOM_DATA_SEED=… to reproduce)` with `console.log`.
- Random helpers: `randomInt`, `randomAlpha`, `randomHex` and `randomWords`. `randomWords` produces 3–6 words of 3–8 letters each.
- `definitionOf`, `checksOf`, `ZodDefinition` and `ZodCheckDefinition` are the introspection layer. `definitionOf` is the only place that reaches `_zod.def`, and it does so through `asStub`.
- `isOptionalField` treats `optional` and `default` as omittable. `nullable` does not count.
- `unwrapField` strips `optional`, `nullable` and `default` wrappers recursively.
- `EMAIL_SHAPES` and `randomStringForFormat` generate strings for formats: `email`, `url`, `datetime`, `uuid`/`guid`, and plain words as the fallback. The email shapes rotate through plain, plus-tagged, long-TLD and subdomain addresses.
- `satisfyPattern` replaces a value with a sample from `sampleForPattern` when it fails a regex check. It throws if no sample exists for the pattern.
- `clampStringLength` pads with `x` up to the minimum length and slices down to the maximum length.
- `buildValue(schema)` builds one valid value. It handles string, number, boolean, literal, null, enum, array and object. The optional, nullable and default cases are cut off in the visible portion.

## Relationships
- It imports `asStub` from `tests/support/stub.ts` to reach Zod's internals.
- It imports `sampleForPattern` from `tests/support/unit/pattern-samples.ts`. `satisfyPattern` depends on `PATTERN_SAMPLES` there.
- `tests/unit/support/contract-data.spec.ts` is the spec for this module.
- `src/modules/users/tests/schemas.property.spec.ts` is a property spec that uses this generator. `tests/cross-cutting/module-map.spec.ts` and `scripts/lighthouse/evaluate.ts` are also linked to it in the dependency graph. The visible portion of the file does not show how they use it.

## Notes
- Seeding is per process and happens once. Set `RANDOM_DATA_SEED` to reproduce a failing run.
- Numbers are always whole values. Constraints such as `.int()` may not survive into the generated Zod schema, even when the OpenAPI spec says `integer`.
- For strings, the pattern check runs after the length clamp, so clamping cannot break a pattern match.
- `default` fields count as optional. Otherwise `invalidPayloads` would assert a "missing required field" 422 that the API never returns.
- A pattern with no registered sample makes `validPayload` throw instead of emitting an illegal value.
- Arrays are generated with at least one element.
