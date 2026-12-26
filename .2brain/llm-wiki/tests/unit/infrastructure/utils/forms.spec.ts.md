---
source: tests/unit/infrastructure/utils/forms.spec.ts
source_sha256: daf24e82fca1ec68bae70587133da5733b02485a133e132252ad728aa9be9fe7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:31:24.291680+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/forms.spec.ts

## Purpose
Vitest unit tests for the form-body helpers in `src/infrastructure/utils/forms.ts`. They check how form values are turned into API request bodies. The main concerns are clearing fields with `null`, omitting empty or unchanged values, and sequencing multipart uploads with follow-up clears.

## Key elements
- **Local zod schemas** (`translated`, `patchSchema`, `createSchema`, `entrySchema`, `subscriptionSchema`): small strict schemas defined in the spec. They fix the shapes under test, so the tests don't depend on any real module's body.
  - `translated`: a locale-to-nullable-object record.
  - `patchSchema`: nullable fields, including a regex-guarded one and a URL.
  - `createSchema`: nothing clears.
  - `entrySchema`: a field that accepts `''`.
  - `subscriptionSchema`: an array field.
- **`shapeBody` tests**:
  - An emptied nullable field becomes `null`. This includes a pattern-guarded field such as `locale`, which refuses `''` by regex rather than by min length.
  - An emptied field with no clear spelling is omitted.
  - `''` is kept where the schema accepts it.
  - `undefined` keys are never emitted.
  - Keys the schema doesn't know pass straight through, for example a `Blob`.
  - The shaped body passes `safeParse` on the schema.
- **`shapeBody` with a baseline (PATCH)**:
  - Fields equal to the loaded record are omitted.
  - `''`, `undefined` and `null` count as the same value, so an untouched empty is not sent as a clear.
  - A value emptied by the form becomes `null`.
  - Arrays are compared deeply.
- **`shapeBody` with nested objects**:
  - A removed locale stays `null`.
  - Nested objects are diffed against their own baseline, and unchanged parts are dropped.
- **`toRequestBody`**: loads the schema by name (`'UpdateNoteByIdBody'`) and shapes the body against it. The test expects `{ title: '' }` to resolve to `{}`.
- **`uploadThenClear`**:
  - With no nulls, it makes a single `upload` call.
  - With nulls, it strips them from the upload and sends them afterwards in a separate `clear` call. The result is the clear call's result.
  - If the upload rejects, `clear` is not called and the error propagates.
- **`omitNulls`**: drops null values only for the listed keys. Non-null listed keys are kept, and keys outside the list are ignored. The tests show only listed keys appearing in the output.

## Relationships
The only import under test is `src/infrastructure/utils/forms.ts` (imported as `@/infrastructure/utils/forms.ts`), which exports `omitNulls`, `shapeBody`, `toRequestBody` and `uploadThenClear`. The spec otherwise depends on `vitest` and `zod`. The `toRequestBody` test relies on the real schema named `UpdateNoteByIdBody` being resolvable. It has no other graph neighbors.

## Notes
- `uploadThenClear` is tested with `vi.fn` stubs for `upload` and `clear`.
- The `toRequestBody` test is the only one that depends on a real, generated schema. The rest use the local schemas.
