---
source: tests/support/unit/pattern-samples.ts
source_sha256: f5ac9dacc52a4d36bda8ba0feedd1d03797db1d940c609d55844dd1872d7907f
context_sha256: 82f4ea1aa49a27de30b2d81f744d898993acfb347053778506a1dc32ce2f68fc
generated_at: 2026-12-14T12:06:09.835242+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/pattern-samples.ts

## Purpose
Holds a single table of known-good sample strings for regex `pattern`s that the API contract (`openapi.yaml`) declares but that a generator can't build a value for by itself. Every generator that walks the contract shares this table, so a tricky pattern is registered once. A generator that finds no entry fails loudly instead of emitting a value the contract forbids. The file is a fork of a backend file of the same name and is not kept in sync with it.

## Key elements
- `PATTERN_SAMPLES` (module-private `Record<string, string>`): maps a regex source string to a valid sample. Keys are written exactly as `openapi.yaml` writes them. Entries cover:
  - Locale: `'it'`
  - CountryCode: `'IT'`
  - CurrencyCode: `'EUR'`
  - Id: an ObjectId-shaped string, `'65dc8a99604c307b702b5ccc'`
  - Identifier-like patterns: `'abc'` or `'it'`
  - An https-only URL: `'https://example.com/hook'`
- `sampleForPattern(source)` (exported): returns the registered sample for a regex source, or `undefined` if there is no entry.

## Relationships
- The listed neighbor is `tests/support/unit/contract-data.ts`. This file's source contains no import or reference to it.
- The module doc says the table serves "every generator that walks the contract", including one that reads the contract's own regex and one that reads the generated zod schema. This file exports only the lookup. The generators that call `sampleForPattern` are not shown here.

## Notes
- Lookup is an exact string match on the regex source. The same key works for the raw OpenAPI pattern and for `RegExp.source` on the generated zod schema.
- The `\w` key (`'^[\\w-]+$'`) is there because the generated zod schema writes `[A-Za-z0-9_]` that way. The equivalent `'^[A-Za-z0-9_-]+$'` is also registered.
- Samples are chosen to do more than match the pattern:
  - `'EUR'` is the shop's own currency, so payloads also pass the refund and checkout rules that compare currencies.
  - The ObjectId-shaped id is one this backend would accept.
- A new tricky pattern needs a new entry whose key matches the contract's regex source exactly. Otherwise `sampleForPattern` returns `undefined`.
