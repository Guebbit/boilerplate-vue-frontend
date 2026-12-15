---
source: shared/rules/schemas/static-pages.generated.schema.json
source_sha256: 99dc2d4bdddaad179a77848423d6e0b93412c3904ec1774fb11398d1bba07bef
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:48:04.002949+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/schemas/static-pages.generated.schema.json

## Purpose
A JSON Schema (draft 2020-12) that validates a "static pages" data file: an object holding a list of page names. The `.generated` name suggests it is produced by tooling rather than hand-edited, but the file itself does not say how it is generated or used.

## Key elements
- `type: object` with a single property, `pages`.
- `pages`: an array with at least one item (`minItems: 1`). Each item must be a string matching `^[a-z]+$`, meaning lowercase ASCII letters only, with no digits, hyphens, underscores, or spaces.
- `required: ["pages"]`: the `pages` key must be present.
- `additionalProperties: false`: no keys other than `pages` are allowed.

## Relationships
No graph neighbors are listed, so there are no visible dependencies or consumers.

## Notes
- The pattern rejects names such as `about-us`, `faq2`, or `About`.
- The schema does not enforce unique items (`uniqueItems` is absent), so duplicate page names pass validation.
- If this file is generated, edit the generator rather than this file. The generator is not identified here.
