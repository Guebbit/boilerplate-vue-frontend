---
source: src/infrastructure/utils/forms.ts
source_sha256: ddfc5e0f1310c8bcc104b20a35e3d84d92047604e028f8f9b15e70c061a314d4
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-14T10:02:04.462733+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/forms.ts

## Purpose
The form-to-wire boundary. On the wire, `null` clears an optional field (RFC 7396), an omitted field leaves it alone, and `''` is legal only where the schema allows it. Text inputs know none of this, so this file translates form state into a request body once, using the loaded record to decide what changed and the generated Zod schema to decide how "empty" is spelled.

## Key elements
- `shapeBody(schema, form, baseline?)` — core, synchronous translator. Takes any Zod schema, the form values, and an optional loaded record. With a baseline (PATCH) unchanged fields are omitted. Without one (create/PUT) everything the form holds is sent. Validates nothing and never throws.
- `toRequestBody(name, form, baseline?)` — async wrapper around `shapeBody`. Looks up a generated schema by name via a dynamic `import('@api/schemas')`, and returns the body typed as `z.input` of that schema.
- `BodySchemaName` — type: any export of `@api/schemas` whose name ends in `Body`.
- `uploadThenClear(body, sendUpload, sendClears)` — splits a body that has both an upload and `null` clears. It sends the non-null entries as multipart first. Only if any `null` exists does it send a second JSON PATCH with just the clears, and it returns that second response in that case. It is not atomic. If the second request fails, the caller sees the rejection.
- `WithoutClears<T>` / `OnlyClears<T>` — types for the two halves of that split.
- `omitNulls(patch, keys)` — returns a fresh object containing only the listed keys whose values are non-null. It is for optimistic local updates, where the cached shape never holds `null`.
- Internal helpers:
  - `shapeObject` / `shapeField` — recurse through plain objects, diffing against the baseline.
  - `spellEmpty` — probes the field schema with `safeParse('')` and `safeParse(null)`. It keeps `''` if accepted, else uses `null` if accepted, else omits the key. If the schema has no entry for the key, the raw value passes through.
  - `childSchema` / `unwrapField` — walk object/record schemas and strip optional/nullable wrappers.
  - `unchanged` / `isEmpty` — treat `undefined`, `null` and `''` as one "empty" value when comparing.

## Relationships
- Imports `isEqual` and `isPlainObject` from `lodash-es`. Imports only types from `zod`.
- Gets its schemas from `@api/schemas` (the generated contract). The doc comments also reference `validateRequestAgainstContract` as the twin that detects call sites that skipped `toRequestBody`. It is not defined here.
- The graph neighbors `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts` are linked through the dependency graph. The file content shows no direct interaction with them.

## Notes
- Bundle size drives several choices. `@api/schemas` is imported type-only or dynamically so the ~350 KB contract chunk stays out of entry bundles. `zod` is never imported as a value, so `unwrapField` uses Zod's `.type` discriminator and `.unwrap()` instead of `instanceof`.
- A nested object that is unchanged versus a baseline is dropped entirely. With no baseline, an empty `{}` is kept as a real value.
- An empty value for a field whose schema accepts neither `''` nor `null` is omitted (a create has nothing to clear).
- Arrays, files, numbers and non-empty strings pass through unchanged.
