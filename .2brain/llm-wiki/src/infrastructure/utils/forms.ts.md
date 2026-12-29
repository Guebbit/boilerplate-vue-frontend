---
source: src/infrastructure/utils/forms.ts
source_sha256: 25eb1c98a5bde514d3d1eb5edf50b75e5ad0552f5fb5e41db988221dad009fd3
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-29T05:53:57.556781+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/forms.ts

## Purpose
This file is the boundary between form state and the API wire format. On the wire, `null` clears an optional field (RFC 7396), an omitted key leaves the field alone, and `''` is legal only where the schema allows it. Text inputs know none of this, so the file translates once, here. The loaded record decides which fields changed. The generated Zod schema decides how an empty value is spelled.

## Key elements
- `shapeBody(schema, form, baseline?)` is the synchronous core.
  - It recursively shapes form values against a Zod schema.
  - With a `baseline` (a PATCH), it drops unchanged fields.
  - Without one (a create or a PUT), it sends everything.
  - It never validates and never throws.
- `toRequestBody(name, form, baseline?)` is the async wrapper over `shapeBody`.
  - It lazy-loads `@api/schemas` via dynamic `import()` and looks up the schema by export name.
  - It returns a `Promise` typed as `z.input<...>` of that schema.
- `BodySchemaName` is the union of `@api/schemas` export names ending in `Body`.
- `uploadThenClear(body, sendUpload, sendClears)` handles a save that carries both an upload and clears.
  - Multipart parts can't be `null`, so the non-null entries go out as a multipart upload.
  - If any `null` entries exist, they follow as a second JSON PATCH.
  - It resolves with the clears response when there was one, otherwise with the upload response.
- `WithoutClears<T>` and `OnlyClears<T>` are the mapped types for the two halves of that split.
- `omitNulls(patch, keys)` returns a fresh object holding only the non-null entries among `keys`. It is for fields that accept `null` on the wire but never hold `null` in the local cached shape.
- Internal helpers:
  - `spellEmpty` probes the field schema with `safeParse`. It keeps `''` if accepted, else uses `null` if accepted, else omits the key.
  - `shapeField` and `shapeObject` do the recursion.
  - `unwrapField` and `childSchema` navigate optional, nullable, object and record schemas.
  - `unchanged` treats `undefined`, `null` and `''` as one "empty" value when diffing, then falls back to lodash `isEqual`.

## Relationships
- The `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts` neighbors are linked through the dependency graph. Nothing in this file references either of them directly.
- The file depends on `lodash-es` (`isEqual`, `isPlainObject`). It uses `zod` and `@api/schemas` for types only.
- Its docs refer to `validateRequestAgainstContract` as the companion that reports when a call site skipped `toRequestBody`. That function is not defined here.
- It also refers to `response-schema-lookup.ts` for the reason the schemas are type-only imports.

## Notes
- Bundle size drives several choices.
  - `zod` and `@api/schemas` are imported as types only, because a value import would pull the roughly 350 KB contract chunk into entry bundles.
  - `unwrapField` reads Zod's `.type` discriminator instead of using `instanceof`.
- A nested object that is unchanged against its baseline is omitted, not sent as `{}`. Without a baseline, `{}` is kept as a real value.
- A key the schema doesn't know passes through, for example an upload. An empty value there keeps its raw `''` or `null`.
- `uploadThenClear` is not atomic. If the clears request fails, the caller gets the rejection and the form stays dirty.
- Several type casts are deliberate and commented in the source, since the compiler can't see what the schema probe guarantees.
