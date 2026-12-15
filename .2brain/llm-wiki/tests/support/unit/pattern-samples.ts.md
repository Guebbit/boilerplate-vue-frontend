---
source: tests/support/unit/pattern-samples.ts
source_sha256: f5ac9dacc52a4d36bda8ba0feedd1d03797db1d940c609d55844dd1872d7907f
context_sha256: 82f4ea1aa49a27de30b2d81f744d898993acfb347053778506a1dc32ce2f68fc
generated_at: 2026-12-15T05:27:17.765961+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/pattern-samples.ts

## Purpose
A single lookup table of known-good sample strings for regex `pattern`s that the API contract (`openapi.yaml`) declares but that a generator can't build a value for on its own. Every generator that walks the contract shares it, so a tricky pattern is registered once. A generator that finds no entry fails loudly instead of emitting a value the contract forbids. It is a fork of a backend file and is not kept in step with it.

## Key elements
- `PATTERN_SAMPLES` (module-private): a `Record<string, string>` keyed on the regex source exactly as `openapi.yaml` writes it. This is also what `RegExp.source` gives on the generated zod schema. Entries cover:
  - Locale (BCP 47), sample `'it'`.
  - CountryCode (ISO 3166-1 alpha-2), sample `'IT'`.
  - CurrencyCode (ISO 4217), sample `'EUR'`, the shop's own currency.
  - Id, sample `'65dc8a99604c307b702b5ccc'`, an ObjectId-shaped value.
  - Several identifier-shaped patterns, including the `\w` form, sample `'abc'` (`'it'` for the two-letter one).
  - An https-only URL pattern, sample `'https://example.com/hook'`.
- `sampleForPattern(source)` (exported): returns the registered sample for a regex source, or `undefined` if there is no entry.

## Relationships
`tests/support/unit/contract-data.ts` is the related file in the dependency graph. This file's header says that "every generator that walks the contract" shares the table, so `contract-data.ts` is the likely caller of `sampleForPattern`. The file itself imports nothing.

## Notes
- Keys must match the regex source character for character. In a TypeScript string literal, a backslash is doubled (`'^[\\w-]+$'`).
- Both the OpenAPI-derived and zod-derived generators look patterns up in the same table, so a pattern's spelling in each half of the contract needs its own key. That is why equivalent identifier patterns are listed separately.
- The `Id` and `CurrencyCode` samples are chosen so that payloads also pass this backend's own rules, such as the refund and checkout currency comparison. They are not chosen only to satisfy the contract.
- A missing pattern returns `undefined`. The caller is responsible for failing loudly.
