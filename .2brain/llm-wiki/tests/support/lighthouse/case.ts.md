---
source: tests/support/lighthouse/case.ts
source_sha256: 858e6185b91aa6fc9740390b7d4d59bed0f428af75b65203fc7c2a407fba9b39
context_sha256: c5597ebe5e9248eb8aa0f820425447ee1c6b06d92f0ca33902bb48b4c0586490
generated_at: 2026-12-14T08:50:32.052522+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/lighthouse/case.ts

## Purpose
Defines the type shape of one Lighthouse audit case: which route to load, who views it, and which audit failures are known and accepted. Cases live alongside their module (`src/modules/<name>/tests/lighthouse.ts`) so deleting a module removes its cases; `tests/lighthouse/site.ts` holds cases belonging to no module. The file contains only types, with no runtime code.

## Key elements
- `PrepareContext`: what a case's `prepare` hook receives.
  - `origin`: the app origin where the audit build is served (from `appOrigin()` in `scripts/e2e/ports.ts`).
  - `subjects`: guarantee name → row id, from the backend's `/__test/scenario`.
- `LighthouseCase`: one page the audit loads.
  - `name`: `<module>/<name>`, the id used in reports and the baseline.
  - `route`: the app path. `{subject:product.rich}` is replaced by that row's id from `/__test/scenario`.
  - `persona?`: an `E2ERole`; the seeded account to sign in as through the real form first. A guest when absent.
  - `prepare?`: `(page, context) => Promise<void>`; drives the page like a person before the runs (e.g. add to cart). Runs once per case.
  - `seo?`: opt-in to asserting the SEO audits.
  - `exceptions?`: audit id → reason it fails and is accepted.
- `CaseRules`: `Pick<LighthouseCase, 'name' | 'seo' | 'exceptions'>`, the fields evaluation reads (what to assert, not how to reach the page).

## Relationships
- Imports `E2ERole` from `tests/support/scenario-description.ts` for `persona`, and `Page` (type only) from `puppeteer-core` for `prepare`.
- `src/modules/notes/tests/lighthouse.ts` and `tests/lighthouse/site.ts` define `LighthouseCase` values.
- `scripts/lighthouse/collect.ts`, `evaluate.ts` and `run.ts` are the audit scripts that consume these types. `CaseRules` is the narrower slice meant for the evaluation step.

## Notes
- `seo` is opt-in so a private page (a signed-in page or the cart, which are never crawled) is never SEO-audited by accident.
- A stale exception, one whose audit passed in every run, fails the audit run itself.
- The file's header comment points to `docs/understand/tours.md` for the how-to on adding a case.
