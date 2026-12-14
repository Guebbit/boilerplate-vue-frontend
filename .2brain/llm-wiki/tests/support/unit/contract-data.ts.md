---
source: tests/support/unit/contract-data.ts
generated_at: 2026-12-14T08:51:37.741169+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/contract-data.ts

## Purpose
A Zod 4 schema-driven payload generator for tests. It is a fork of the paired backend's `contract-data.ts` and is not kept in sync with it. It is pointed at the generated Zod schemas for the REST contract (`schemas.zod.ts` under `contracts/rest.generated/`). The form property specs use it to check that a form accepts every legal body and rejects each body that has exactly one field broken. It walks Zod 4's own introspection data instead of using a generator library, because those libraries lag behind Zod major versions.

## Key elements
- `validPayload(schema)` – returns a payload that satisfies the schema.
- `invalidPayloads(schema)` – returns payloads that each violate exactly one constraint. Its implementation is past the visible part of the file.
- `resolveContractDataSeed()` – exported. Returns `RANDOM_DATA_SEED` when it is a finite number, otherwise a fresh random value.
- `createRandom` / `ensureSeeded` – a Mulberry32 PRNG, one per process. The seed is chosen on first use and logged with `console.log` so a failing run can be reproduced.
- Random helpers: `randomInt`, `randomAlpha`, `randomHex`, `randomWords`.
- `definitionOf` – the single place that reads Zod's internal `_zod.def`, using `asStub`.
- `checksOf` – reads a schema's checks (min/max length, pattern, and so on).
- `isOptionalField` – true for `optional` and `default` types. It is false for `nullable`.
- `unwrapField` – strips optional, nullable and default wrappers.
- `randomStringForFormat` – produces strings for the email, url, datetime, uuid/guid formats, and falls back to random words. Email addresses rotate through `EMAIL_SHAPES`: plain, plus-tagged, long TLD, and subdomain.
- `satisfyPattern` – checks each `regex` check and substitutes a sample from `sampleForPattern`. It throws if no sample exists for a pattern.
- `clampStringLength` – pads with `x` to the minimum length or slices to the maximum.
- `buildValue` – builds one valid value per Zod type. It handles string, number, boolean, literal, null, enum, array and object. The optional/nullable/default branch is cut off in the visible part.

## Relationships
- `tests/support/stub.ts` – imports `asStub`, used to reach Zod's internal definition.
- `tests/support/unit/pattern-samples.ts` – imports `sampleForPattern`. Patterns without a sample make `satisfyPattern` throw, and the error message tells you to add an entry to `PATTERN_SAMPLES` there.
- `tests/unit/support/contract-data.spec.ts` – the unit spec for this module.
- `tests/cross-cutting/module-map.spec.ts` and `scripts/lighthouse/evaluate.ts` – these are neighbors in the dependency graph. The visible portion shows no direct interaction with them.

## Notes
- The PRNG state is shared across the process and is seeded lazily. Set `RANDOM_DATA_SEED=<n>` to reproduce a run.
- A field with a `default` is treated as optional. Otherwise `invalidPayloads` would assert a "missing required field" 422 that the API can't produce. `nullable` fields are still required.
- Numbers are always generated as whole numbers. This is because `type: integer` in `openapi.yaml` does not always survive into the generated zod schema as `.int()`.
- In `buildValue`, string patterns are applied after length clamping, so padding or truncation cannot invalidate the pattern.
- Arrays always have at least one element.
- Failures from a missing pattern sample are deliberate. The alternative would be emitting a value the contract forbids, which would look like an endpoint bug.
- The `no-console` lint rule is disabled on the seed log so the seed still reaches the terminal when the logger is mocked.
