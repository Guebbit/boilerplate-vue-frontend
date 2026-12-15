---
source: tests/support/lighthouse/case.ts
source_sha256: 858e6185b91aa6fc9740390b7d4d59bed0f428af75b65203fc7c2a407fba9b39
context_sha256: c5597ebe5e9248eb8aa0f820425447ee1c6b06d92f0ca33902bb48b4c0586490
generated_at: 2026-12-14T12:02:09.419235+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/lighthouse/case.ts

## Purpose
Defines the TypeScript shape of one Lighthouse audit case: which route to load, who views it, and which audit failures are known and accepted. Cases live with their module (`src/modules/<name>/tests/lighthouse.ts`) so deleting a module removes its cases. Cases that belong to no module live in `tests/lighthouse/site.ts`. The file contains only types, with no runtime code.

## Key elements
- `PrepareContext`: the argument passed to a case's `prepare` hook.
  - `origin`: the app origin, where the audit build is served. It comes from `appOrigin()` in `scripts/e2e/ports.ts`.
  - `subjects`: a read-only map of guarantee name to row id, taken from the backend's `/__test/scenario`.
- `LighthouseCase`: one page the audit loads.
  - `name`: `<module>/<name>`, the id used in reports and in the baseline.
  - `route`: the app path. `{subject:product.rich}` is replaced by that row's id from `/__test/scenario`.
  - `persona?`: an `E2ERole` (seeded account) to sign in as through the real form first. When absent, the visitor is a guest.
  - `prepare?`: `(page, context) => Promise<void>`. It drives the page like a person before the runs, for example adding to the cart. It runs once per case.
  - `seo?`: opt-in flag to assert the SEO audits too. Private pages (signed-in pages, the cart) are never crawled, so they should not be SEO-audited by accident.
  - `exceptions?`: a map of audit id to the reason it fails and is accepted. A stale exception (its audit passed in every run) fails the audit run itself.
- `CaseRules`: `Pick<LighthouseCase, 'name' | 'seo' | 'exceptions'>`. These are the fields the evaluation reads: what to assert, not how to reach the page.

## Relationships
- Imports the `E2ERole` type from `tests/support/scenario-description.ts` for `persona`, and the `Page` type from `puppeteer-core` for `prepare`.
- `src/modules/notes/tests/lighthouse.ts` and `tests/lighthouse/site.ts` define cases that use these types (module-owned cases and the cases that belong to no module).
- `scripts/lighthouse/run.ts`, `collect.ts` and `evaluate.ts` are the audit scripts that sit alongside this file in the dependency graph. The file's own comments point to the `CaseRules` subset as what the evaluation reads, and to `prepare`, `route` and `persona` as what is used to reach the page. They do not say which script uses which.

## Notes
- `CaseRules` separates "what to assert" from "how to reach the page", so evaluation code does not need the page-driving fields.
- `seo` is opt-in on purpose. Leaving it out means SEO audits are not asserted.
- The file's header comment refers to a "how to add one" doc, but I could not confirm that the path it names exists in this repository.
