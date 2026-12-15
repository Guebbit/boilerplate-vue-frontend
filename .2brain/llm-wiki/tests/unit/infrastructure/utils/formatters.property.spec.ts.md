---
source: tests/unit/infrastructure/utils/formatters.property.spec.ts
source_sha256: 0d80f968c7aebe76f91bea2916516e2057c42206c22b1567d585591eefda85e3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:24:15.648508+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/formatters.property.spec.ts

## Purpose
Property-based tests (using `fast-check`) for `src/infrastructure/utils/formatters.ts`. They assert rules that must hold for every input, such as never throwing, fallback behavior, and idempotence. This differs from the example-based `formatters.spec.ts`, which owns specific values. The layer exists because sampling a space that could be covered exhaustively once caused heavy mutation-test survivors elsewhere in the repo (`response-schema-map.ts`).

## Key elements
- `RUN`: shared fast-check config with the fixed seed `20_260_808` and `endOnFailure: true`. Every `fc.assert` uses it.
- `nullish()`: arbitrary yielding `null` or `undefined`. Both are kept because the formatter signatures accept both.
- `amountText()`: arbitrary producing API-style signed decimal strings with 0–4 places. It builds them with `fromMinor(BigInt(minor), scale)` from `money`.
- `vi.mock('@/i18n')`: pins `getCurrentLocale()` to `'en'`, so the machine's locale cannot affect assertions.
- `describe('formatText')`:
  - The result is never blank.
  - It equals `EMPTY_VALUE` exactly for blank or undefined input, or when the input is `EMPTY_VALUE` itself.
  - Non-blank input is returned unchanged, not trimmed.
  - It is idempotent.
- `describe('formatCurrency')`:
  - It returns `EMPTY_VALUE` iff the input is not a decimal string, checked with `isDecimal`.
  - It never throws for any currency string.
  - A bad currency code degrades to a plain number, not `EMPTY_VALUE`.
  - The number of decimal places shown matches the places in the input text. Values stay under 1000 so a `,` can only be a decimal mark.
- `describe('formatFlag')`: the result is the true label, the false label, or `EMPTY_VALUE`. The fallback applies only to nullish input, so `false` must not take it.
- `describe('formatDateTime')` and `describe('formatDate')`:
  - Neither throws on arbitrary strings.
  - Both return `EMPTY_VALUE` for falsy input.
  - `formatDate` output is never longer than `formatDateTime` for the same ISO string.

## Relationships
- Imports `fromMinor` and `isDecimal` from `@/infrastructure/utils/money` to generate and classify amounts.
- Mocks `@/i18n` so the locale is fixed to `'en'`.
- No graph neighbors are listed for this file.

## Notes
- Determinism rules:
  - Runs are seeded, so failures reproduce.
  - Each counterexample found should be added as an ordinary `it()` regression case, with the seed in a comment.
- `numRuns` comes from the `TEST_PROPERTY_RUNS` knob and is kept modest because these tests run on the pre-commit path. The file itself sets no `numRuns`.
- Before adding a case, check `formatters.spec.ts` so a fact isn't asserted in two places.
- Date tests assert only non-throwing behavior and length. Invalid date strings are expected to produce "Invalid Date" rather than an exception.
