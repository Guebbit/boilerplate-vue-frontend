---
source: tests/unit/infrastructure/utils/formatters.property.spec.ts
source_sha256: 6045a0154c7d298faebcbcdc0b90d07ab45c66d8fe87b4c6f6819a7dd8c8f04b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:31:09.907426+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/formatters.property.spec.ts

## Purpose
Property-based tests (using `fast-check`) for `src/infrastructure/utils/formatters.ts`. They assert rules that must hold for every input, rather than the hand-picked values that example-based tests cover. The file exists because sampling a space that could be generated exhaustively let many mutants survive elsewhere in the repo (the `response-schema-map.ts` case cited in the header). Upload predicates are tested in a separate uploads property spec.

## Key elements
- `RUN` – shared `fast-check` options: fixed seed `20_260_808` and `endOnFailure: true`. Every `fc.assert` uses it.
- `nullish()` – arbitrary producing `null` or `undefined`. Both are kept because the formatter signatures accept both.
- `amountText()` – arbitrary for API-style decimal strings (signed, 0–4 places), built with `fromMinor` from `@/infrastructure/utils/money`.
- `vi.mock('@/i18n')` – pins `getCurrentLocale()` to `'en'`, so the machine's locale cannot affect results.
- `describe('formatText')` – checks that the result is never blank. It also checks that the fallback `EMPTY_VALUE` appears exactly when the input is nullish or whitespace-only, or equals `EMPTY_VALUE`. Non-blank input is returned unchanged, not trimmed. The function is idempotent.
- `describe('formatCurrency')`:
  - It returns `EMPTY_VALUE` exactly when the input is not a decimal string, as judged by `isDecimal`.
  - It never throws for any currency string.
  - A bad currency code still shows the amount instead of `EMPTY_VALUE`.
  - The number of fraction digits shown equals the places in the input text.
- `describe('formatFlag')` – the result is the true label, the false label, or `EMPTY_VALUE`. The fallback applies only to nullish input, so `false` must not take it.
- `describe('formatDateTime')` / `describe('formatDate')` – neither throws for any string. `formatDate` output is never longer than `formatDateTime` output for the same ISO date.

## Relationships
- Imports `EMPTY_VALUE`, `formatCurrency`, `formatFlag`, `formatText`, `formatDateTime` and `formatDate` from `@/infrastructure/utils/formatters`, which is the code under test.
- Uses `fromMinor` and `isDecimal` from `@/infrastructure/utils/money` to build inputs and to define the expected fallback rule for currency.
- Mocks `@/i18n` for the locale.

## Notes
- Determinism is the rule. Runs are always seeded. Each counterexample found should be added as an ordinary `it()` regression case, with the seed in a comment.
- `numRuns` comes from the `TEST_PROPERTY_RUNS` knob and is kept modest because these tests run on the pre-commit path. The file itself does not set `numRuns`.
- The header says the example-based `formatters.spec.ts` owns specific values, such as exact boundaries and shipped message copy. Check it before adding a case here, so a fact is not asserted twice.
- The "shows exactly the places" test keeps the whole part under 1000, so a `,` before digits can only be a decimal mark.
