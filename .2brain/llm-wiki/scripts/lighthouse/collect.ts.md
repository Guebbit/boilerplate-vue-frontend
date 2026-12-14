---
source: scripts/lighthouse/collect.ts
source_sha256: 69e52f57a5768baac03b7039560b5eb1427ef14bbd89f3ee4a7b6ab39af59998
context_sha256: f19ca19966e3e2a7178bfed9e385e47931eb86a4b5cd4517b2b7643bacda3b14
generated_at: 2026-12-14T07:55:15.268818+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/collect.ts

## Purpose
The I/O half of the Lighthouse runner. For each audit case it opens an isolated browser context, optionally signs in as a seeded persona through the real login form, runs the case's `prepare` hook, then runs Lighthouse N times and returns the reports. Each case gets its own context, so cookies from a signed-in case never leak into the next. Lighthouse 13 keeps cookies and storage across runs but clears the HTTP cache, so every run is a cold-cache load of a signed-in visitor.

## Key elements
- `MeasuredRun` (exported interface): one run's output.
  - `report` is the narrowed `Report` that `evaluate` reads.
  - `lhr` is the full Lighthouse result, written as `run-<n>.json`.
  - `html` is the HTML report.
- `collectCase(audit, scenario, browser, runs)` (exported): the only entry point. It creates a browser context and a page, calls `measureCase`, and always closes the context in `finally`.
- `measureCase`: looks up the persona's account in `scenario.accounts`. It throws if the case names a persona that the backend did not seed. It then signs in if there is an account, calls `audit.prepare(page, { origin, subjects })`, and measures `runs` times.
- `signIn`: goes to `${appOrigin()}/en/login`, types the email and password, and calls `requestSubmit()` on the form. If the account has a `totpSecret`, it also answers the two-factor challenge. It then waits until the path no longer contains `/login`. Any failure is rethrown with the account email in the message, with the original error as `cause`.
- `answerChallenge`: waits for `#two-factor-challenge-page`, generates a code with `loginTotpCodeFor(secret, backendOrigin())`, types it and clicks submit.
- `measureOnce`: calls `lighthouse(url, lighthouseFlags(port), undefined, page)` on the already signed-in page. It throws if Lighthouse returns nothing, and takes the first HTML report if `report` is an array.
- `toReport`: narrows the Lighthouse result to `finalDisplayedUrl`, `runtimeError`, audit score, display mode, numeric value and details, category scores and audit refs, and `benchmarkIndex`.
- `sequentially`: runs async steps one after another.

## Relationships
- `../e2e/totp` provides `loginTotpCodeFor` for the staff two-factor step.
- `../e2e/ports` provides `appOrigin()` and `backendOrigin()`.
- `./chrome` provides the `AuditBrowser` type, the launched Chrome that `collectCase` receives.
- `./settings` provides `lighthouseFlags(port)`.
- `./route` provides `resolveRoute`, which turns the case's route into a path.
- `./evaluate` provides the `Report` type that `toReport` produces.
- `tests/support/lighthouse/case` provides the `LighthouseCase` type (`name`, `persona`, `route`, `prepare`).
- `tests/support/scenario-description` provides the `ScenarioDescription` type, describing what the backend seeded.
- `run.ts` is a graph neighbor. This file does not import it, but the `@module` doc calls this the "I/O half of the runner", which suggests `run.ts` consumes `collectCase`.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file does not use it.

## Notes
- Runs are strictly sequential, because Lighthouse runs must never overlap.
- No Lighthouse config is passed, so Lighthouse's default mobile config is used with the flags layered on top.
- `details` is cast to `{ items?: { url?: string }[] }`. This is safe only because just `network-requests` rows are read, and they carry a `url`.
- `signIn` and `answerChallenge` mirror the Cypress support helpers `submitLoginForm` and `answerChallengePage`.
- A refused two-factor code surfaces as a timeout in the wait for leaving `/login`, because the challenge page lives under that path.
