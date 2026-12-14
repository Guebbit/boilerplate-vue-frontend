---
source: tests/support/unit/pattern-samples.ts
generated_at: 2026-12-14T08:53:35.304522+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/pattern-samples.ts

## Purpose
A single lookup table of known-good sample strings for regex `pattern`s that the API contract declares but that a generator can't build a value for on its own. Every contract-walking generator shares it, so a tricky pattern is registered once, and a generator that finds no entry fails loudly instead of emitting a value the contract forbids. It is a fork of the backend's `tests/support/pattern-samples.ts` and is not kept in sync with it.

## Key elements
- `PATTERN_SAMPLES` (module-private): a `Record<string, string>` keyed on the regex source exactly as `openapi.yaml` writes it. Entries:
  - Locale (BCP 47 tag): `'it'`
  - CountryCode (ISO 3166-1 alpha-2): `'IT'`
  - CurrencyCode (ISO 4217): `'EUR'`
  - Id: an ObjectId-shaped `'65dc8a99604c307b702b5ccc'`
  - Several identifier-shaped patterns, including the `\\w` spelling: `'abc'` or `'it'`
  - An https-only URL: `'https://example.com/hook'`
- `sampleForPattern(source)`: the only export. It returns the registered sample for a regex source, or `undefined` if there is no entry.

## Relationships
The only graph neighbor is `tests/support/unit/contract-data.ts`. The visible content has no imports, so nothing here depends on it. The doc comment describes consumers as "every generator that walks the contract", so contract-driven generators in this area presumably call `sampleForPattern`.

## Notes
- Keys must match the regex source character for character. This is also what `RegExp.source` returns on the generated zod schema, so the contract-side and zod-side generators hit the same entry.
- The `\w` form (`'^[\\w-]+$'`) is a separate entry because the generated zod schema spells `[A-Za-z0-9_]` that way.
- Sample values are chosen to satisfy business rules as well as the pattern. `EUR` is the shop's own currency, so it passes the refund and checkout rules that compare it with the payment's. The Id sample is one this backend would accept, not just one the contract accepts.
- A new contract pattern needs a new entry here. Callers should treat `undefined` as an error rather than fall back to a made-up value.
