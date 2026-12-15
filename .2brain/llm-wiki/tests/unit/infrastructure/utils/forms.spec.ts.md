---
source: tests/unit/infrastructure/utils/forms.spec.ts
generated_at: 2026-12-15T05:35:38.978774+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/forms.spec.ts

## Purpose
Vitest unit tests for the form-body helpers in `src/infrastructure/utils/forms.ts`: `shapeBody`, `toRequestBody`, `uploadThenClear` and `omitNulls`. They pin down how form values become API request bodies. Cleared fields are spelled `null` where the schema allows it, otherwise omitted. PATCH bodies are diffed against the loaded record. Nulls are split out of multipart uploads.

## Key elements
- **Local zod schemas** — `translated`, `patchSchema`, `createSchema`, `entrySchema` and `subscriptionSchema`. They are defined locally because the tests target the generic rule about a schema's shape, not any one module's body.
  - `translated`: a locale-to-nullable-object record.
  - `patchSchema`: nullable fields, including a regex-guarded `locale` and a `url` field.
  - `createSchema`: a create body where nothing clears.
  - `entrySchema`: a field that accepts `''`.
  - `subscriptionSchema`: an array field.
- **`shapeBody` tests**
  - Cleared nullable fields (min-length or pattern-guarded) become `null`.
  - An emptied field with no clear spelling is omitted.
  - `''` is kept where the schema accepts it.
  - Undefined keys are never emitted.
  - Keys the schema doesn't know pass through, such as a `Blob` under `imageUpload`.
  - The result passes `safeParse` on the schema.
  - **With a baseline (PATCH):** fields equal to the baseline are omitted. `''`, `undefined` and `null` count as the same value. A clear is sent only if the record had a value. Arrays are compared deeply.
  - **Nested objects:** a removed locale stays `null`. Nested objects are diffed against their own baseline, and unchanged entries are dropped.
- **`toRequestBody`** — loads the schema by name (`'UpdateNoteByIdBody'`) and shapes the body against it. The test asserts that `{ title: '' }` resolves to `{}`.
- **`uploadThenClear(body, upload, clear)`**
  - With no nulls, it makes a single upload call and returns its result.
  - With nulls, it uploads the body without them, then calls `clear` with only the nulls and returns the clear result.
  - If the upload rejects, `clear` is never called and the error propagates.
- **`omitNulls(obj, keys)`** — drops null values only for the listed keys. Non-null values and keys outside the list are left alone.

## Relationships
This file has no graph neighbors. It imports only `src/infrastructure/utils/forms.ts` (the code under test, via the `@/` alias), plus `vitest` and `zod`.

## Notes
- `toRequestBody` is tested against a real, named generated schema (`UpdateNoteByIdBody`), so that test depends on the schema's existence and shape.
- `uploadThenClear` is tested with `vi.fn` mocks for `upload` and `clear`.
