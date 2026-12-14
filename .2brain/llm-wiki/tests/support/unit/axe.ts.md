---
source: tests/support/unit/axe.ts
source_sha256: 94c602cb72c7d01b5f1beebbb3d4703bcb2a2e5a50569b4c04aee71da99748fb
context_sha256: 7c3fc5d8c69eb8bd9407c4412e3961bd65591e56e20e96b34488281c7fe62350
generated_at: 2026-12-14T08:51:10.862131+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/axe.ts

## Purpose
A single helper that runs one axe-core accessibility audit against a rendered DOM in the unit specs and returns the violations as readable lines. Every unit a11y spec goes through it so the jsdom-specific axe options live in one place. jsdom computes no layout, so some rules can only give false answers there.

## Key elements
- `axeViolations(root = document.body, options = JSDOM_OPTIONS): Promise<string[]>` — the only export. It calls `axe.run(root, options)` and maps each violation to `"<rule id>: <first node html>"`. An empty array means clean, so specs assert `toEqual([])` and a failure prints what to inspect.
- `JSDOM_OPTIONS` (module-private `RunOptions`):
  - `color-contrast` is disabled because it needs computed styles and layout.
  - `region` is disabled because it expects a whole page, not a mounted fragment.
  - `identical-links-same-purpose` (WCAG 2.4.9, AAA) is enabled. It is outside axe's default tags, so it is named explicitly.

## Relationships
- Used by the unit specs `tests/unit/app/tours.spec.ts` and `tests/unit/ui/translation-tabs.spec.ts`, which audit their rendered output through `axeViolations`.

## Notes
- Passing `options` **replaces** the jsdom defaults rather than merging with them. A spec that scopes to named rules therefore also loses the `color-contrast` and `region` disabling.
- axe reports `identical-links-same-purpose` only as "pass" or "incomplete", never as a violation. This helper reads only `violations`, so it cannot fail on that rule. The file's comments say the bell spec asserts that two notices read differently.
- Only the first offending node's HTML is reported per violation.
