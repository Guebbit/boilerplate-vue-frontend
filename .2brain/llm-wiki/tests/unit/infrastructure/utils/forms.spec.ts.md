---
source: tests/unit/infrastructure/utils/forms.spec.ts
generated_at: 2026-12-19T04:43:30.591182+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/forms.spec.ts

## Purpose
Vitest unit tests for the form-body helpers in `src/infrastructure/utils/forms.ts`. They cover how form values are turned into request bodies: clearing fields with `null`, omitting empties, diffing against a loaded record, and splitting multipart uploads from clears.

## Key elements
- **Local zod schemas** (`translated`, `patchSchema`, `createSchema`, `entrySchema`, `subscriptionSchema`): define the body shapes under test. They are local on purpose, because the tests target the generic rule driven by a schema's shape and not any one module's body.
- **`shapeBody` tests**:
  - An emptied nullable field becomes `null`. This includes pattern-guarded fields such as `locale`.
  - An emptied field with no clear spelling, as in a create body, is omitted.
  - `''` is kept where the schema accepts it.
  - `undefined` keys are never emitted.
  - Keys the schema doesn't know pass through unchanged, for example a `Blob`.
  - The output of a PATCH-style case passes `safeParse` on the same schema.
- **`shapeBody` with a baseline (PATCH)**:
  - Fields equal to the loaded record are omitted.
  - `''`, `undefined` and `null` count as the same value, so an untouched empty is not sent as a clear.
  - A value emptied by the form is sent as `null`.
  - Arrays are compared deeply.
- **`shapeBody` with nested objects**:
  - A removed locale stays `null`.
  - Nested objects are diffed against their own baseline, and unchanged parts are dropped.
- **`toRequestBody`**: `toRequestBody('UpdateNoteByIdBody', { title: '' })` resolves to `{}`. It loads the schema by name and shapes the body against it.
- **`uploadThenClear`**:
  - With no nulls, it makes one upload call and never calls `clear`.
  - With nulls, it strips them from the upload and sends them afterwards in a separate `clear` call, whose result it returns.
  - If the upload rejects, the error propagates and `clear` is not called.
- **`omitNulls`**: for the listed keys, it drops null values and keeps non-null ones. Keys outside the list are ignored.

## Relationships
It imports `omitNulls`, `shapeBody`, `toRequestBody` and `uploadThenClear` from `src/infrastructure/utils/forms.ts` (imported through the `@/` alias), and uses `zod` for the schemas and `vitest` for the runner and mocks. It has no graph neighbors.

## Notes
- The `toRequestBody` test relies on a real generated schema named `UpdateNoteByIdBody`. This is the only test here that depends on generated code instead of a local schema.
- `uploadThenClear` is tested with `vi.fn` mocks for the `upload` and `clear` callbacks.
