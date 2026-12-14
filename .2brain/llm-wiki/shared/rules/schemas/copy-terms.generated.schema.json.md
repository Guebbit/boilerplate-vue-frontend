---
source: shared/rules/schemas/copy-terms.generated.schema.json
source_sha256: ab412f5a3dd687beb29f7b995ecc552112941d9253138a898b239c531b08ffbf
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:00:11.140314+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/schemas/copy-terms.generated.schema.json

## Purpose
A generated JSON Schema (draft 2020-12) that validates a "copy terms" data object: a mapping of two-letter language codes to dictionaries of lowercase term-to-term string pairs. It gives a machine-checkable contract for the terminology data. The `.generated` name indicates it is produced by tooling and is not meant to be edited by hand.

## Key elements
- **Root object**: requires a single `terms` property. `additionalProperties: false` rejects any other top-level key.
- **`terms` keys**: must match `^[a-z]{2}$`, i.e. two lowercase letters, such as a language code.
- **Per-language object**: each value is an object mapping a source term to a replacement term.
  - Keys must match `^[a-z]+(?: [a-z]+)*$`.
  - Values are strings that must match the same pattern.
- **Shared term pattern**: `^[a-z]+(?: [a-z]+)*$` means one or more lowercase ASCII words separated by single spaces.

## Relationships
No graph neighbors. Nothing in the dependency graph is shown referencing this schema, and the schema references nothing else. It has no `$ref` or `$id`.

## Notes
- The term pattern is strict. It rejects uppercase letters, digits, hyphens, apostrophes, accented or non-ASCII characters, punctuation, and leading, trailing or double spaces.
- Language codes are limited to exactly two lowercase letters, so region-tagged codes like `en-US` fail validation.
- Because the file is generated, changes should be made in its generator or source definition, not in this file. The generator is not visible here.
- The schema doesn't say which side of each pair is the source term and which is the replacement.
