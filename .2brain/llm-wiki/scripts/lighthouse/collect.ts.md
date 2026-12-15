---
source: scripts/lighthouse/collect.ts
source_sha256: 69e52f57a5768baac03b7039560b5eb1427ef14bbd89f3ee4a7b6ab39af59998
context_sha256: f19ca19966e3e2a7178bfed9e385e47931eb86a4b5cd4517b2b7643bacda3b14
generated_at: 2026-12-14T09:43:05.523846+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/collect.ts

## Purpose
The I/O half of the Lighthouse runner. For each audit case it opens an isolated browser context, optionally signs in as a seeded persona through the real login form, runs the case's `prepare` step, then runs Lighthouse several times and returns the reports. Each run is a cold-cache load of a signed-in visitor, because Lighthouse 13 keeps cookies and storage across runs but clears the HTTP cache.

## Key elements
- `MeasuredRun` (interface): one measured run, holding `report` (the `Report` that `evaluate` reads), `lhr` (the full Lighthouse result, written as `run-<n>.json`) and `html` (the HTML report).
- `collectCase(audit, scenario, browser, runs)` (the only export): creates a new browser context and page, calls `measureCase`, and always closes the context afterwards. It returns `Promise<MeasuredRun[]>`.
- `measureCase` (internal): looks up the persona's account in `scenario.accounts`. It throws if the persona was named but the backend seeded no such account. It then signs in, calls `audit.prepare?.(page, { origin, subjects })`, and measures `runs` times against `appOrigin()` plus `resolveRoute(audit.route, scenario.subjects)`.
- `signIn` (internal): goes to `/en/login`, types the email and password, and submits the form with `requestSubmit()`. For staff accounts with a `totpSecret` it then answers the challenge page. It waits until the path no longer contains `/login`. Any failure is rethrown with the account email in the message.
- `answerChallenge` (internal): waits for `#two-factor-challenge-page`, gets a code from `loginTotpCodeFor(secret, backendOrigin())`, types it and clicks submit.
- `measureOnce` (internal): calls `lighthouse(url, lighthouseFlags(port), undefined, page)` on the already signed-in page, with no custom config. It throws if Lighthouse returns nothing, and it takes the first report when `result.report` is an array.
- `toReport` (internal): narrows a Lighthouse `Result` to the `Report` fields `evaluate` uses. These are `finalDisplayedUrl`, `runtimeError`, per-audit score, display mode, numeric value and details, per-category score and `auditRefs`, and `benchmarkIndex`.
- `sequentially` (internal): runs an async step N times one after another.

## Relationships
- `scripts/lighthouse/chrome.ts`: supplies the `AuditBrowser` type. `collect.ts` uses its `browser` (to create contexts) and its `port` (passed to the Lighthouse flags).
- `scripts/lighthouse/evaluate.ts`: defines the `Report` type that `toReport` produces.
- `scripts/lighthouse/route.ts`: `resolveRoute` turns a case's route into a path using the seeded subjects.
- `scripts/lighthouse/settings.ts`: `lighthouseFlags(port)` provides the flags for each run.
- `scripts/e2e/ports.ts`: `appOrigin()` and `backendOrigin()` give the app URL and the backend URL.
- `scripts/e2e/totp.ts`: `loginTotpCodeFor` generates the two-factor code.
- `tests/support/lighthouse/case.ts`: defines `LighthouseCase` (`name`, `persona`, `route`, `prepare`).
- `tests/support/scenario-description.ts`: defines `ScenarioDescription` (`accounts`, `subjects`).
- `scripts/lighthouse/run.ts`: listed as a graph neighbor. It is presumably the caller of `collectCase`, but this file does not show that.
- `src/infrastructure/utils/logger.ts`: listed as a neighbor, but this file does not use it.

## Notes
- Lighthouse runs must never overlap, so they go through `sequentially` rather than `Promise.all`.
- The `details` cast in `toReport` is deliberate. Only `network-requests` rows are read, and they carry a `url`.
- The sign-in flow mirrors the Cypress support's `submitLoginForm` and `answerChallengePage`.
- The login path is hard-coded to `/en/login`.
