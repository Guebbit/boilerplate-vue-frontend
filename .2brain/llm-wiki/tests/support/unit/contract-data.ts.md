---
source: tests/support/unit/contract-data.ts
source_sha256: 91f074fd353ce89da228498d8e9e4ee544ee846f7e81b6efaf35ef4760c93069
context_sha256: 798cc135204bedf570977682f5cbf0e814c609ae3e456757e92a1421f89cfcd3
generated_at: 2026-12-19T06:31:20.385894+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/contract-data.ts

## Purpose
A Zod 4 schema-driven payload generator for tests. It is a fork of the paired backend's contract-data helper and is not kept in step with it. It is pointed at the repo's generated Zod REST contract schemas. The form property specs use it to check that a form accepts every legal body and rejects each body with one field broken. It walks Zod 4's own introspection of each schema's internal definition, because third-party generator libraries lag behind Zod majors.

## Key elements
- `validPayload(schema)` and `invalidPayloads(schema)` are the two documented entry points. `validPayload` returns a payload that satisfies the schema. `invalidPayloads` returns payloads that each violate exactly one constraint. Their definitions are past the end of the visible content.
- `resolveContractDataSeed()` is exported. It returns `RANDOM_DATA_SEED` if that is a finite number, and otherwise a fresh random value.
- `createRandom` and `ensureSeeded` implement a Mulberry32 PRNG. There is one per process, and it is seeded lazily on first use. The seed is printed with `console.log` as `[contract-data] seed=… (rerun with RANDOM_DATA_SEED=… to reproduce)`.
- `randomInt`, `randomAlpha`, `randomHex` and `randomWords` are the random primitives. `randomWords` produces 3–6 words of 3–8 letters each.
- `definitionOf` is the only place that reaches into the schema's internal definition. It does this through `asStub`. `checksOf` unwraps check definitions.
- `isOptionalField` treats `optional` and `default` as omittable. `nullable` does not count.
- `unwrapField` recursively strips `optional`, `nullable` and `default` wrappers.
- `randomStringForFormat` handles the formats `email`, `url`, `datetime` and `uuid`/`guid`. Anything else gets random words. Emails rotate through four shapes: plain, plus-tagged, long TLD and subdomain.
- `satisfyPattern` checks each `regex` check. If a value fails, it substitutes a sample from `sampleForPattern`. It throws if no sample exists.
- `clampStringLength` pads with `x` to the minimum length or truncates to the maximum.
- `buildValue` builds one valid value per Zod type. The visible cases are:
  - `string`, with clamping applied first and the pattern applied last.
  - `number`, which is always a whole number within the `greater_than`/`less_than` bounds.
  - `boolean`, `literal` and `null`.
  - `enum`, `array` (at least one element, or `min_length` if larger) and `object`.
  - The `optional`/`nullable` wrapper cases begin at the point where the visible content ends.

## Relationships
- `tests/support/stub.ts` supplies `asStub`, which `definitionOf` uses to read the internal Zod definition.
- `tests/support/unit/pattern-samples.ts` supplies `sampleForPattern`, the known-good samples used by `satisfyPattern`. A missing sample throws an error that tells the reader to add one to `PATTERN_SAMPLES` there.
- `tests/unit/support/contract-data.spec.ts` is the unit spec for this module.
- `src/modules/users/tests/schemas.property.spec.ts` is a property spec. The module header names the form property specs as the intended consumers.
- `scripts/lighthouse/evaluate.ts`, `scripts/mutation/ci/cli.ts` and `tests/cross-cutting/module-map.spec.ts` are linked in the dependency graph. The visible content does not show how they use this module.

## Notes
- The seed is printed once per process so a failing run can be reproduced. Setting `RANDOM_DATA_SEED` pins it. The `console.log` is deliberate and bypasses the logger, which may be mocked.
- `default` fields count as optional. Treating them as required would make `invalidPayloads` emit a "missing required field" case that expects a 422 the API cannot return. `nullable` fields remain required, so that coverage is not lost.
- `validPayload` refuses to emit a value that breaks a declared `pattern`. A new pattern in the contract needs an entry in `pattern-samples.ts`, or generation throws.
- Numbers are always integers. Generated Zod schemas can lose an OpenAPI `type: integer` constraint (for example `items[].quantity`), so whole numbers satisfy both forms.
- `datetime` values use the current time, so they are not seed-deterministic.
