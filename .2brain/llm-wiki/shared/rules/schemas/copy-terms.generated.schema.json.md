---
source: shared/rules/schemas/copy-terms.generated.schema.json
source_sha256: ab412f5a3dd687beb29f7b995ecc552112941d9253138a898b239c531b08ffbf
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:48:00.391779+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/schemas/copy-terms.generated.schema.json

## Purpose
A JSON Schema (draft 2020-12) that validates a generated "copy terms" data file: a lookup of term-to-term string mappings grouped by two-letter language code. The `.generated` name suggests the schema is produced by tooling rather than hand-edited, though nothing in the file itself confirms this.

## Key elements
- **Root object**: requires a single `terms` property; `additionalProperties: false` rejects any other top-level key.
- **`terms`**: an object whose keys must match `^[a-z]{2}$` (a lowercase two-letter language code).
- **Per-language value**: an object mapping source terms to replacement terms.
  - Keys must match `^[a-z]+(?: [a-z]+)*$`.
  - Values must be strings matching the same pattern.

The shared pattern allows only lowercase ASCII words separated by single spaces. It rejects digits, punctuation, uppercase letters, hyphens, accents, and leading, trailing or repeated spaces.

## Relationships
No dependency-graph neighbors. The file is a standalone schema, and nothing in its content references other files.

## Notes
- The patterns are strict: non-ASCII or accented terms would fail validation, even for languages that need them.
- Language codes are checked only for shape (two lowercase letters), not against a list of real ISO 639-1 codes.
- Which direction the mapping goes (for example source to preferred wording) is not stated in the schema.
