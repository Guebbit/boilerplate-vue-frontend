---
source: tests/unit/infrastructure/utils/formatters.property.spec.ts
source_sha256: 0d80f968c7aebe76f91bea2916516e2057c42206c22b1567d585591eefda85e3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:08:49.817151+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/formatters.property.spec.ts

## Purpose
Property-based tests (using `fast-check` with Vitest) for `src/infrastructure/utils/formatters.ts`. Where the example-based `formatters.spec.ts` checks specific values, this file checks rules that must hold for every generated input. It exists to avoid the weakness of sampling a space that could be covered exhaustively. The header cites `response-schema-map.ts` as the earlier case, where exhaustive generation raised mutation score from 55% to about 96%.

## Key elements
- `RUN`: shared fast-check config with a fixed seed (`20_260_808`) and `endOnFailure: true`. Passed to every `fc.assert`.
- `nullish()`: arbitrary yielding `null` or `undefined`, since the formatter signatures accept both.
- `amountText()`: arbitrary producing API-style signed decimal strings with 0–4 places, built with `fromMinor` from `money`.
- `vi.mock('@/i18n')`: pins `getCurrentLocale` to `'en'` so the machine's locale cannot affect assertions.
- `describe('formatText')`:
  - never returns a blank string
  - returns `EMPTY_VALUE` exactly for blank or nullish input (or input equal to `EMPTY_VALUE`)
  - returns non-blank input unchanged, not trimmed
  - is idempotent
- `describe('formatCurrency')`:
  - returns `EMPTY_VALUE` for anything that is not a decimal string (checked with `isDecimal`), and never for one that is
  - never throws for any currency code
  - on an invalid currency, still shows the amount rather than `EMPTY_VALUE`
  - shows exactly as many decimal places as the input text carries
- `describe('formatFlag')`: the result is the true label, the false label, or `EMPTY_VALUE` only for nullish. `false` must not fall into the fallback branch.
- `describe('formatDateTime')` and `describe('formatDate')`:
  - never throw on any string
  - return `EMPTY_VALUE` for nullish or empty input
  - `formatDate` output is never longer than `formatDateTime` output for the same ISO date

## Relationships
The dependency graph lists no neighbors for this file. From its imports, it tests `@/infrastructure/utils/formatters` (`EMPTY_VALUE`, `formatCurrency`, `formatFlag`, `formatText`, `formatDateTime`, `formatDate`), uses `fromMinor` and `isDecimal` from `@/infrastructure/utils/money` to build and validate amount inputs, and mocks `@/i18n`.

## Notes
- Two rules from the header: every run is seeded, and every counterexample found should become an ordinary `it()` regression case with the seed noted in a comment.
- `numRuns` comes from the `TEST_PROPERTY_RUNS` knob and is kept modest because these tests run on the pre-commit path. The file itself does not set `numRuns`.
- The header says this file is split from the example-based `formatters.spec.ts`, which owns specific values. Check it before adding a case so a fact is not asserted twice. The upload predicates have their own property spec.
- The "shows exactly the places" test keeps the whole part under 1000 so any `,` before digits can only be a decimal mark.
