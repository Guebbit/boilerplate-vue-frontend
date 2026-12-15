---
source: tests/support/unit/axe.ts
source_sha256: 94c602cb72c7d01b5f1beebbb3d4703bcb2a2e5a50569b4c04aee71da99748fb
context_sha256: 7c3fc5d8c69eb8bd9407c4412e3961bd65591e56e20e96b34488281c7fe62350
generated_at: 2026-12-14T12:02:48.215420+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/axe.ts

## Purpose
A single shared helper that runs one axe-core accessibility audit over the rendered DOM in unit specs and returns the violations as readable lines. Every unit a11y spec goes through it, so the jsdom-specific axe options are defined in one place. jsdom computes no layout, so two rules can only give a false answer and are turned off.

## Key elements
- `axeViolations(root = document.body, options = JSDOM_OPTIONS): Promise<string[]>` runs `axe.run(root, options)` and maps each violation to `"<rule id>: <first node html>"`. An empty array means clean, so specs assert `toEqual([])`, and a failure prints what to look at.
- `JSDOM_OPTIONS` (module-private `RunOptions`) sets these rules:
  - `color-contrast` is disabled because it needs computed styles and layout.
  - `region` is disabled because it expects a whole page, not a mounted part.
  - `identical-links-same-purpose` (WCAG 2.4.9, AAA) is enabled. It is outside axe's default tags, so it is named explicitly.

## Relationships
- `tests/unit/app/tours.spec.ts` and `tests/unit/ui/translation-tabs.spec.ts` are neighbors in the dependency graph, so they are the specs that use this helper for their a11y checks.

## Notes
- Passing `options` **replaces** the jsdom defaults rather than merging with them. A spec that scopes to named rules must also decide for itself about `color-contrast` and `region`.
- `identical-links-same-purpose` only yields "pass" or "incomplete" in axe, never a violation. Because the helper reads only `violations`, it can never fail on that rule. The file says the bell spec asserts that the two notices read differently.
- Only the first node's HTML (`nodes[0]?.html`) is reported for each violation. Other affected nodes are not shown.
