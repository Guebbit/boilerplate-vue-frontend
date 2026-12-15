---
source: scripts/eslint/index.ts
source_sha256: bd6f025c57124b79c02d0cdd8f0d2af4a09013c70b0bf6eb79d0a6da4af0342b
context_sha256: b44acd5d909e83180128bf600322482e021457b563c820c8503104ce1d938573
generated_at: 2026-12-14T09:40:13.395792+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/index.ts

## Purpose
Entry point for the design system's project-local ESLint plugin. It collects every custom rule into a single rule table. The rules encode conventions specific to this repo and have only one consumer, so they live here instead of in a published plugin. Each rule has its own file so it can be unit-tested with `RuleTester` (see `tests/unit/scripts/eslint/`). The paired backend uses the same layout in its own `scripts/eslint/`.

## Key elements
- **Default export**: an object mapping rule names, as used in `eslint.config.ts`, to rule implementations. It is the only export.
- Rules registered:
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
- Imports one rule module per sibling file in `scripts/eslint/`. Each is a camelCase export (for example `commentLinks` from `comment-links.ts`, `themeToken` from `theme-token.ts`).
- `eslint.config.ts` consumes this table and refers to the rules by the keys defined here.
- `tests/unit/scripts/design-lint-config.spec.ts` is a related test of the lint configuration.

## Notes
- The file only maps names to rules and contains no logic.
- Adding a rule means creating its own file, importing it, and adding an entry to the table. The key must match the name used in `eslint.config.ts`.
