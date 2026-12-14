---
source: tests/unit/infrastructure/utils/forms.spec.ts
generated_at: 2026-12-14T09:09:12.907769+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/forms.spec.ts

## Purpose
Vitest unit tests for the form-body helpers in `src/infrastructure/utils/forms.ts`: `shapeBody`, `toRequestBody`, `uploadThenClear` and `omitNulls`. They pin down how form values are turned into API request bodies, covering clearing fields with `null`, omitting empties, diffing against a loaded record for PATCH, and splitting file uploads from clears.

## Key elements
- **Local zod schemas** (test fixtures, not imported from the app, because the rules under test depend on schema shape):
  - `translated`: a locale-to-nullable-object record.
  - `patchSchema`: nullable fields, a regex-guarded `locale`, and `website` as a nullable URL.
  - `createSchema`: nothing in it clears.
  - `entrySchema`: a field that accepts `''`.
  - `subscriptionSchema`: an array field.
- **`shapeBody` tests**:
  - A cleared field becomes `null` if the schema is nullable, including pattern-guarded fields like `locale`.
  - An emptied field with no clear spelling is omitted.
  - `''` is kept where the schema accepts it.
  - Undefined keys are never emitted.
  - Keys unknown to the schema pass through unchanged (a `Blob` is returned by identity).
  - The output passes `safeParse` on the schema.
- **`shapeBody` with a baseline (PATCH)**:
  - Fields equal to the baseline are dropped.
  - `''`, `undefined` and `null` count as the same value, so an untouched empty is not a clear.
  - A value emptied by the form is sent as `null`.
  - Arrays are compared deeply.
- **`shapeBody` nested objects**:
  - A removed locale stays `null`.
  - Nested children are spelled per their own schema.
  - Nested objects are diffed against their own baseline.
- **`toRequestBody`**: loads a schema by name (`'UpdateNoteByIdBody'`) and shapes the body against it. The test only checks that `{ title: '' }` resolves to `{}`.
- **`uploadThenClear(body, upload, clear)`**:
  - With no nulls, it makes a single `upload` call and returns that result.
  - Otherwise nulls are stripped from the multipart upload and sent afterwards in a separate `clear` call, and its result is returned.
  - If the upload rejects, `clear` is not called and the error propagates.
- **`omitNulls(obj, keys)`**: drops null values only for the listed keys. Other keys are left alone, null or not.

## Relationships
The file has no graph neighbors. It imports only from `src/infrastructure/utils/forms.ts` (via the `@/infrastructure/utils/forms.ts` alias), plus `vitest` and `zod`.

## Notes
- `toRequestBody` is exercised against a real named schema, so that test depends on `UpdateNoteByIdBody` existing in the schema source `toRequestBody` loads from. The other `shapeBody` tests use only the local schemas.
- `uploadThenClear` is tested with `vi.fn` stubs for `upload` and `clear`.
