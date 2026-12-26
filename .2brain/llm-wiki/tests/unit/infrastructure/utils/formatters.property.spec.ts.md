---
source: tests/unit/infrastructure/utils/formatters.property.spec.ts
source_sha256: 6045a0154c7d298faebcbcdc0b90d07ab45c66d8fe87b4c6f6819a7dd8c8f04b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:56:29.109706+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/formatters.property.spec.ts

## Purpose
Property-based tests (using `fast-check`) for `src/infrastructure/utils/formatters.ts`. They assert rules that must hold for every input, complementing the example-based `formatters.spec.ts`, which owns specific values such as exact boundaries and shipped copy. The file exists because sampling a space that could have been generated exhaustively was a known failure mode in this repo. The header cites `response-schema-map.ts`, whose mutation score rose from 55% to about 96% after exhaustive generation replaced sampling. Upload predicates are covered in a separate uploads property spec.

## Key elements
- `RUN`: shared `fast-check` options with a fixed seed (`20_260_808`) and `endOnFailure: true`. Every `fc.assert` uses it.
- `nullish()`: arbitrary that yields `null` or `undefined`. Both are needed because the formatter signatures accept both.
- `amountText()`: arbitrary that builds a signed decimal string with 0–4 places via `fromMinor(BigInt(minor), scale)`.
- `vi.mock('@/i18n')`: pins `getCurrentLocale` to `'en'`, so the machine's locale cannot affect results.
- `describe('formatText')`:
  - The result is never blank.
  - The fallback `EMPTY_VALUE` is returned exactly for blank or nullish input.
  - Non-blank input is returned unchanged, not trimmed.
  - The function is idempotent.
- `describe('formatCurrency')`:
  - It returns `EMPTY_VALUE` for anything that is not a decimal string (checked with `isDecimal`), and never for one.
  - It never throws, even for arbitrary currency strings.
  - A bad currency code still shows the amount instead of `EMPTY_VALUE`.
  - The number of decimal places shown equals the number of places in the input text.
- `describe('formatFlag')`: the result is `EMPTY_VALUE` only for nullish input, otherwise the true or false label. `false` must not fall into the fallback branch.
- `describe('formatDateTime')` and `describe('formatDate')`: neither throws on arbitrary strings. `formatDate` output is never longer than `formatDateTime` for the same ISO string.

## Relationships
No graph neighbors are listed for this file. In its source it imports the functions under test and `EMPTY_VALUE` from `@/infrastructure/utils/formatters`, and `fromMinor` and `isDecimal` from `@/infrastructure/utils/money`, which it uses to build and check amount inputs. It also mocks `@/i18n`.

## Notes
- **Seeding is mandatory.** A random seed would make failures unreproducible and make rare failures look like flake. Each counterexample found should also be added as an ordinary `it()` regression case, with the finding seed in a comment.
- **Run count.** `numRuns` comes from the `TEST_PROPERTY_RUNS` knob and is deliberately modest, because these tests run on the pre-commit path. The file itself does not set `numRuns` in `RUN`.
- **No duplication.** Check `formatters.spec.ts` before adding a case here, so the same fact is not asserted twice.
- **Fraction-digit test.** It keeps the whole part under 1000, so a `,` followed by digits can only be a decimal mark and not a thousands separator.
