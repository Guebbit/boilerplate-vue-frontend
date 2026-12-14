---
source: shared/rules/schemas/static-pages.generated.schema.json
source_sha256: 99dc2d4bdddaad179a77848423d6e0b93412c3904ec1774fb11398d1bba07bef
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:00:14.856838+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/schemas/static-pages.generated.schema.json

## Purpose
A JSON Schema (draft 2020-12) that validates a "static pages" data file. The file must be an object containing a list of page names. The `.generated` in the filename suggests it is produced by tooling, but the file itself does not say how or by what.

## Key elements
- **Root**: `type: object`, with `additionalProperties: false`, so no keys other than `pages` are allowed.
- **`pages`** (required): an array with `minItems: 1`, so it cannot be empty.
- **`pages.items`**: each entry is a string matching `^[a-z]+$`, meaning lowercase ASCII letters only. Digits, hyphens, underscores, slashes, uppercase letters and empty strings are all rejected.

## Relationships
No graph neighbors are listed, so no dependencies or consumers are visible from this file. It is self-contained and has no `$ref`s or imports.

## Notes
- The pattern is strict. Page names like `about-us`, `faq2` or `Contact` fail validation.
- The schema does not enforce `uniqueItems`, so duplicate page names pass.
- The schema has no `$id` or `title`.
