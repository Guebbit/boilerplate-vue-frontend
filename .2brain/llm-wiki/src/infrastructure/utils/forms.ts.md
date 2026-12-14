---
source: src/infrastructure/utils/forms.ts
source_sha256: ddfc5e0f1310c8bcc104b20a35e3d84d92047604e028f8f9b15e70c061a314d4
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-14T08:13:55.416620+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/forms.ts

## Purpose
The form-to-wire boundary. It translates form state into API request bodies: on the wire `null` clears an optional field (RFC 7396), an omitted key leaves it alone, and `''` is legal only where the schema allows it. A text input knows none of this, so `toRequestBody` does the translation in one place. It uses the loaded record to decide what changed and the generated Zod schema to decide how "empty" is spelled.

## Key elements
- `shapeBody(schema, form, baseline?)` is the synchronous core. It returns a `Record<string, unknown>` and never throws or validates.
  - With no `baseline` (a create or a PUT), it sends everything the form holds.
  - With a `baseline` (a PATCH), it omits unchanged fields. Empty values (`undefined`, `null`, `''`) compare as equal to each other.
  - Nested plain objects are recursed into against child schemas. A nested object with no changes is dropped when a baseline exists.
  - Keys the schema doesn't know pass through, for example uploads.
- `toRequestBody(name, form, baseline?)` is the async entry point. It lazily `import('@api/schemas')`, looks up the schema by name, and calls `shapeBody`. The result is typed as `z.input<BodySchemas[TName]>`.
- `BodySchemaName` is the union of `@api/schemas` export names ending in `Body`.
- `uploadThenClear(body, sendUpload, sendClears)` handles a save that carries an upload and clears. Multipart parts can't be `null`, so it sends the non-null entries via `sendUpload`. Only if any `null` is present, it then sends a JSON PATCH of just the clears via `sendClears`. It returns the clears' response if there was one, otherwise the upload's.
- `WithoutClears<T>` and `OnlyClears<T>` are the mapped types for the two halves of that split.
- `omitNulls(patch, keys)` returns a fresh object with only the non-null entries among `keys`. It is for fields where `null` clears on the wire but the local cached shape never holds `null`.
- Internal helpers:
  - `spellEmpty` probes the field schema with `safeParse`. It keeps `''` if accepted, else uses `null` if accepted, else omits the key. With no schema it returns the raw value.
  - `childSchema` and `unwrapField` navigate object and record schemas, stripping optional and nullable wrappers.
  - `shapeField`, `shapeObject`, `unchanged` and `isEmpty` do the per-field and per-level work.

## Relationships
- Imports `isEqual` and `isPlainObject` from `lodash-es`.
- Imports `zod` types only.
- Imports `@api/schemas` only as a type, plus a dynamic value import inside `toRequestBody`.
- `scripts/lighthouse/evaluate.ts` is the listed graph neighbor. The file content shows no direct interaction with it.
- The module doc refers to a companion `validateRequestAgainstContract`, which flags call sites that skipped `toRequestBody`. It is not defined here.

## Notes
- Imports are deliberately type-only or dynamic. A value import of `zod` or `@api/schemas` would pull the library or the ~350 KB contract chunk into every entry bundle.
- Schema inspection uses Zod's `.type` discriminator and `.unwrap()` rather than `instanceof`, for the same bundle-size reason.
- `uploadThenClear` is not atomic. If the second request fails, the caller sees the rejection and the form stays dirty.
- `shapeBody` and `toRequestBody` validate nothing. Use the contract validator to check a body.
