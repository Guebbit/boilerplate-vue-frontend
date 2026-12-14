---
source: scripts/eslint/index.ts
source_sha256: bd6f025c57124b79c02d0cdd8f0d2af4a09013c70b0bf6eb79d0a6da4af0342b
context_sha256: b44acd5d909e83180128bf600322482e021457b563c820c8503104ce1d938573
generated_at: 2026-12-14T07:52:33.467212+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/index.ts

## Purpose
Entry point for the project-local ESLint plugin that enforces this repo's design-system conventions. It aggregates the individual rule modules into a single rule table. The rules live in the repo rather than in a published plugin because they encode conventions specific to this repo and have only one consumer.

## Key elements
- **Default export**: an object mapping rule names (as referenced in `eslint.config.ts`) to rule implementations.
- Registered rules:
  - `comment-links`
  - `field-autofill`
  - `img-dimensions`
  - `max-depth-through-closures`
  - `mobile-strategy`
  - `navigation-is-a-link`
  - `no-hover-only`
  - `no-number-input`
  - `submit-button`
  - `template-directive-description`
  - `theme-token`

## Relationships
- Imports one rule per file from the sibling modules in `scripts/eslint/`: `comment-links.ts`, `field-autofill.ts`, `img-dimensions.ts`, `max-depth-through-closures.ts`, `mobile-strategy.ts`, `navigation-is-a-link.ts`, `no-hover-only.ts`, `no-number-input.ts`, `submit-button.ts`, `template-directive-description.ts` and `theme-token.ts`.
- `eslint.config.ts` consumes this table and refers to the rules by the keys listed above.
- `tests/unit/scripts/design-lint-config.spec.ts` is related to this plugin through the dependency graph. The file itself does not show how.

## Notes
- The convention is one file per rule, so each rule can be unit-tested with `RuleTester`. The header comment points to `tests/unit/scripts/eslint/` for those tests.
- The header says the paired backend keeps the same layout in its own `scripts/eslint/`.
- Adding a rule means creating its module, then importing it and adding it to the table here. The key becomes the rule name used in the ESLint config.
