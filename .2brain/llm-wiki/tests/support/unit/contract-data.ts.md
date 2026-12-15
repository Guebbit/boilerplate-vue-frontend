---
source: tests/support/unit/contract-data.ts
source_sha256: 91f074fd353ce89da228498d8e9e4ee544ee846f7e81b6efaf35ef4760c93069
context_sha256: a5891ead647812fb3cccc829dff8c4638f80c77f418a6db58abf2cef2450b6ad
generated_at: 2026-12-15T05:26:13.603088+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/contract-data.ts

## Purpose
A Zod 4 schema-driven test-data generator, forked from the paired backend's `contract-data.ts` and not kept in sync with it. It is pointed at the generated Zod contract schemas. The form property specs use it to check that a form accepts every legal body and rejects each body that has one field broken. It walks Zod's own introspection data and does not use a generator library, because those libraries lag behind Zod major versions.

## Key elements
- `validPayload(schema)` – the entry point that returns a payload satisfying the schema.
- `invalidPayloads(schema)` – the entry point that returns payloads that each violate exactly one constraint. Both entry points are described in the module header. Their definitions fall outside the visible part of the file.
- `resolveContractDataSeed()` – the only exported helper visible here. It returns `RANDOM_DATA_SEED` if that is a finite number, and otherwise a fresh random seed.
- `createRandom` / `ensureSeeded` – a Mulberry32 PRNG, with one instance per process. The seed is chosen on first use and printed with `console.log`, together with a rerun hint.
- `randomInt`, `randomAlpha`, `randomHex`, `randomWords` – helpers that draw from the seeded PRNG.
- `definitionOf` / `checksOf` – the only code that reads Zod's internal definition object. `ZodDefinition` and `ZodCheckDefinition` describe the slice of it the generator uses.
- `isOptionalField` – treats `optional` and `default` as omittable. `nullable` does not count, so a nullable field is still reported as missing when absent.
- `unwrapField` – strips `optional`, `nullable` and `default` wrappers recursively.
- `randomStringForFormat` – builds strings for the `email`, `url`, `datetime` and `uuid`/`guid` formats. Anything else gets plain random words. Emails rotate through `EMAIL_SHAPES`: plain, plus-tagged, long TLD and subdomain.
- `clampStringLength` – pads with `x` up to `min_length`, or truncates to `max_length`.
- `satisfyPattern` – swaps in a known-good sample when a `regex` check fails.
- `buildValue` – builds one valid value from the schema type. The visible cases are string, number, boolean, literal, null, enum, array and object. The wrapper cases begin at the end of the visible part.

## Relationships
- `tests/support/stub.ts` – supplies `asStub`, which `definitionOf` uses to reach Zod's internal definition.
- `tests/support/unit/pattern-samples.ts` – supplies `sampleForPattern`, which `satisfyPattern` calls with the regex source.
- `tests/unit/support/contract-data.spec.ts` – the unit spec for this module.
- `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts` – listed as graph neighbours. Their exact use of this file is not visible in the shown content.

## Notes
- Reproduce a failing run with `RANDOM_DATA_SEED=<n>`. The seed is printed once per process.
- `satisfyPattern` throws when a pattern has no entry in `PATTERN_SAMPLES` in `tests/support/unit/pattern-samples.ts`. It does this rather than emit a value the contract forbids.
- In `buildValue`, string values are length-clamped first and pattern-checked last, because clamping could otherwise break a pattern match.
- Numbers are always whole numbers, so they also satisfy fields that OpenAPI declares as `integer` but whose generated Zod schema has no explicit `.int()`.
- Arrays contain at least one element, even when `min_length` is lower.
- `default` fields are treated as optional so that `invalidPayloads` does not produce a "missing required field" case that the API would accept.
