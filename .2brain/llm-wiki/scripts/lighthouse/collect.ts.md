---
source: scripts/lighthouse/collect.ts
source_sha256: 9dbf4cd9529cd327fdb1cd43017294c6d086336cee6a7eb18eb42fd11b1e573a
context_sha256: f19ca19966e3e2a7178bfed9e385e47931eb86a4b5cd4517b2b7643bacda3b14
generated_at: 2026-12-19T04:25:43.612271+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/collect.ts

## Purpose
The I/O half of the Lighthouse runner. For each audit case it drives Chrome (via Puppeteer), optionally signs in as a seeded persona, runs the case's `prepare` step, then runs Lighthouse several times and returns the reports. Each case gets its own browser context, so cookies from a signed-in case never leak into the next one. Lighthouse 13 keeps cookies and storage across runs but clears the HTTP cache, so each run is a cold-cache load of a signed-in visitor.

## Key elements
- **`MeasuredRun`** (exported interface): one measured run. It holds `report` (the narrowed `Report` that `evaluate` reads), `lhr` (the full Lighthouse result, written as `run-<n>.json`) and `html` (the HTML report).
- **`collectCase(audit, scenario, browser, runs)`** (exported): the only entry point. It creates a fresh browser context and page, calls `measureCase`, and always closes the context afterwards. It returns `Promise<MeasuredRun[]>`.
- **`measureCase`** (internal): looks up the persona's account in the scenario's accounts and throws if the backend didn't seed it. It then signs in if there is an account, calls the case's optional `prepare` step, and runs `measureOnce` `runs` times in sequence against `appOrigin()` plus the resolved route.
- **`signIn`** (internal): fills the real `/en/login` form and submits it with `requestSubmit()`. If the account has a `totpSecret`, it calls `answerChallenge`. It then waits until the path no longer contains `/login`. Failures are rethrown with the account email in the message, plus a note when the two-factor challenge was involved.
- **`answerChallenge`** (internal): waits for `#two-factor-challenge-page`, generates a code with `loginTotpCodeFor(secret, backendOrigin())`, types it, and submits the form with `requestSubmit()`.
- **`measureOnce`** (internal): calls `lighthouse(url, lighthouseFlags(port), undefined, page)` on the already signed-in page. It throws if Lighthouse returns nothing, and takes the first HTML report if `report` is an array.
- **`toReport`** (internal): narrows a Lighthouse `Result` to the fields `evaluate` uses. These are `finalDisplayedUrl`, `runtimeError`, per-audit `score`, `scoreDisplayMode`, `numericValue` and `details`, per-category `score` and `auditRefs`, and `environment.benchmarkIndex`.
- **`sequentially`** (internal): runs an async step N times one after another, because Lighthouse runs must never overlap.

## Relationships
- `scripts/lighthouse/chrome.ts`: supplies the `AuditBrowser` type. `collectCase` uses the launched browser to create contexts and its debugging port is passed to Lighthouse.
- `scripts/lighthouse/evaluate.ts`: supplies the `Report` type that `toReport` produces.
- `scripts/lighthouse/route.ts`: `resolveRoute` builds the URL path to measure.
- `scripts/lighthouse/settings.ts`: `lighthouseFlags(port)` provides the Lighthouse flags.
- `scripts/e2e/ports.ts`: `appOrigin()` and `backendOrigin()` give the frontend origin (login page, measured URLs) and the backend origin (TOTP code generation).
- `scripts/e2e/totp.ts`: `loginTotpCodeFor` produces the two-factor code.
- `tests/support/lighthouse/case.ts`: defines `LighthouseCase`, which describes a case (name, persona, route, optional `prepare`).
- `tests/support/scenario-description.ts`: defines `ScenarioDescription`, which describes what the backend seeded (accounts and subjects).
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file doesn't import or use it. `scripts/lighthouse/run.ts` is likewise a neighbor, but nothing in this file shows how the two interact.

## Notes
- The sign-in code mirrors `submitLoginForm`, `signIn` and `answerChallengePage` in the Cypress support. It submits via `form.requestSubmit()` rather than clicking, because the analytics consent banner can cover the button at the headless 800x600 viewport.
- A refused two-factor code surfaces as a timeout in the `/login` path wait, because the challenge page lives under `/login`.
- `toReport` casts `details` to `{ items?: { url?: string }[] }`. This is safe because only `network-requests` rows are read, and they carry a `url`.
- Lighthouse is called with no config, so it uses its default (mobile) config with the flags layered on top.
