---
source: src/infrastructure/utils/forms.ts
source_sha256: 25eb1c98a5bde514d3d1eb5edf50b75e5ad0552f5fb5e41db988221dad009fd3
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-29T05:09:09.143885+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/forms.ts

## Purpose
This file is the boundary between form state and request bodies. On the wire, `null` clears an optional field (RFC 7396), an omitted key leaves it unchanged, and `''` is legal only where the schema allows it. Text inputs know none of this, so `toRequestBody` and `shapeBody` translate once, in this file. The loaded record decides what changed. The generated Zod schema decides how an empty value is spelled.

## Key elements
- **`shapeBody(schema, form, baseline?)`** is the synchronous core. It returns a `Record<string, unknown>`.
  - With a `baseline` (a PATCH), it omits unchanged fields.
  - Without one (a create or PUT), it sends everything the form holds.
  - It recurses into plain objects.
  - It validates nothing and never throws.
- **`toRequestBody(name, form, baseline?)`** wraps `shapeBody` for a generated body schema named by its `@api/schemas` export. It imports the schemas lazily and returns `Promise<z.input<BodySchemas[TName]>>`.
- **`BodySchemaName`** is the type of any `@api/schemas` export whose name ends in `Body`.
- **`uploadThenClear(body, sendUpload, sendClears)`** handles a save that has both an upload and clears.
  - Multipart parts can't be `null`, so it sends the non-null entries as the upload first.
  - It sends the `null` entries as a second JSON PATCH only if any exist.
  - It resolves with the last response sent.
- **`WithoutClears<T>` / `OnlyClears<T>`** are the mapped types for the two halves of that split.
- **`omitNulls(patch, keys)`** returns a fresh object holding only the non-null entries among `keys`. It supports optimistic updates where the cached shape never holds `null`.
- Internal helpers:
  - `isEmpty` treats `undefined`, `null` and `''` as empty.
  - `unwrapField` strips optional/nullable wrappers.
  - `childSchema` looks up a child's schema in an object or record.
  - `spellEmpty` picks `''`, `null` or omission by probing `safeParse`.
  - `shapeField`, `shapeObject` and `unchanged` do the recursive shaping and diffing.

## Relationships
- `scripts/lighthouse/evaluate.ts` is the only listed graph neighbor. This file's content shows no direct interaction with it, so the link is only a dependency-graph relation.
- It depends on `lodash-es` (`isEqual`, `isPlainObject`) and on `zod` (types only).
- It depends on `@api/schemas`, imported by type everywhere and by value only inside `toRequestBody`.
- The module doc names `validateRequestAgainstContract` as its twin. That function flags call sites that skipped this translation. The comments also mention `response-schema-lookup.ts`, which has the same bundle-size concern.

## Notes
- Bundle size drives the design.
  - `@api/schemas` is a type-only import at module level, because a value import would pull a ~350 KB contract chunk into every entry bundle. `toRequestBody` loads it dynamically.
  - `zod` is also type-only. Wrappers are detected through the public `.type` discriminator and `.unwrap()`, not `instanceof`.
- `spellEmpty` works as follows:
  - `''` is kept if the field's schema accepts `''`.
  - Otherwise the value becomes `null` if the schema accepts `null`.
  - Otherwise the key is omitted. For example, a create has nothing to clear.
  - A key the schema doesn't know passes through as-is, which covers uploads.
- Emptiness counts as one value in the diff. An untouched `''` against a missing baseline field counts as unchanged.
- A nested object that is unchanged against a baseline is dropped. With no baseline, `{}` is kept as a real value.
- Arrays, files, numbers and non-empty strings pass through unchanged.
- `uploadThenClear` is not atomic. If the clears request fails, the caller sees the rejection and the form stays dirty.
