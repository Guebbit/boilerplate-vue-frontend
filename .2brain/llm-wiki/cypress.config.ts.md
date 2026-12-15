---
source: cypress.config.ts
source_sha256: 5a9121443a4350c6a9b938d03deb6fa7077449e3e18c308c3da71c33b04299c5
context_sha256: 8b29f1cdcfdaa96a35fc6da190dad9cb690e88266df9df95366c19f870845675
generated_at: 2026-12-14T09:21:44.926983+00:00
model: claude-code:claude-sonnet-5-5
---

# cypress.config.ts

## Purpose
The Cypress configuration for every suite that needs a real browser. The same specs run in two profiles: the demo backend (default) or the real API (the `liveProfile` flag). The config pins the viewport, sets retry and memory behavior, applies the tag filter, and registers the Node-side tasks and hooks that specs reach through `cy.task`.

## Key elements
- **Default export (`defineConfig`)**: sets the screenshot, video and download folders, a fixed desktop viewport taken from `VIEWPORTS.desktop`, and `retries: { runMode: 1, openMode: 0 }`.
- **Memory settings**: `experimentalMemoryManagement: true` and `numTestsKeptInMemory: 5`. These exist so the single-process live run doesn't exhaust Cypress's V8 heap.
- **`expose` block**:
  - `grepTags` comes from `E2E_GREP_TAGS` and drives `@cypress/grep`.
  - `grepFilterSpecs` is enabled.
  - `designCapture` comes from `E2E_DESIGN_CAPTURE` and switches the accessibility sweeps to photographing cases instead of running axe.
  - `designCaptureLocales` comes from `E2E_DESIGN_CAPTURE_LOCALES` and defaults to `en`.
- **`e2e.setupNodeEvents`**:
  - Calls `assertLiveRateLimitStore` first, so a live run fails fast.
  - Registers the single `before:browser:launch` handler, which composes `withWindowSize(windowFor(VIEWPORTS))` and `withDesktopPointer`.
  - Registers `before:run`, which resets the flaky report unless `E2E_SHARDED === 'true'`.
  - Registers `after:spec`, which records flaky (retry-passed) tests and per-spec durations.
  - Defines `sharedTasks`, the Node-side tasks. The visible part begins with the admin API task.
- **`process.loadEnvFile()` and `viteEnvironment`**: load `.env` into `process.env` (a missing file is ignored) and expose the full `.env` through Vite's `loadEnv`.
- **`hostedWebhookSink()`**: lazily starts one webhook sink on `webhookSinkPort()`. The promise is cached at module level so a `cypress open` config reload doesn't bind the port twice.
- **Task and report constants**:
  - `A11Y_REPORT_TASK`, `LAYOUT_REPORT_TASK` and `TOUCH_REPORT_TASK` are task names shared with the `cy.checkPageA11y()`, `cy.checkLayout()` and `cy.checkTouchReachable()` commands.
  - `A11Y_REPORT_DIRECTORY` is `reports/a11y`.
  - `TOUCH_REPORT_DIRECTORY` is `reports/touch`.

## Relationships
- **`scripts/pairing/paired-backend-path.ts`**: supplies `LIVE_SCENARIO_FILE`, `resolveBackendPath` and `resolveLiveResetCommand`. The `.env` load happens first because these read the real environment.
- **`scripts/e2e/cypress-spec-globs.ts`**: provides `ALL_SPEC_GLOBS`.
- **`scripts/e2e/viewports.ts`**: provides `VIEWPORTS`, used for the pinned viewport and for sizing the headless window.
- **`scripts/e2e/browser-launch.ts`**: provides `windowFor`, `withWindowSize` and `withDesktopPointer` for the browser-launch handler.
- **`scripts/e2e/flaky-report.ts`**: provides `flakyTestsIn`, `recordFlakyTests` and `resetFlakyReport`, used by the `before:run` and `after:spec` hooks.
- **`scripts/e2e/spec-durations.ts`**: provides `recordSpecDuration`, which `after:spec` uses to refresh per-spec timings.
- **`scripts/e2e/live-rate-limit-guard.ts`**: provides `assertLiveRateLimitStore`, which aborts a live run when `NODE_RATE_LIMIT_REDIS_URL` is missing.
- **`scripts/e2e/module-tasks.ts`**: provides `withModuleTasks`, which adds each module's own tasks.
- **`scripts/e2e/webhook-sink.ts`**: provides `startWebhookSink`, `verifiesStandardWebhook` and the `WebhookSink` type.
- **`scripts/e2e/webhook-tester.ts`**: provides `readWebhookTester`.
- **`scripts/e2e/ports.ts`**: provides `appOrigin`, `liveBackendPort` and `webhookSinkPort`. The sink port is the one set per shard through `E2E_WEBHOOK_SINK_PORT`.
- **`scripts/e2e/device-session.ts`**: provides `deviceLogin`, `deviceRefresh` and `deviceRequest`.
- **`scripts/e2e/totp.ts`**: provides `forgetLoginCodes`, `loginTotpCodeFor` and `totpCode`.
- **`scripts/e2e/declared-statuses.ts`**: provides `declaredStatuses`.
- **`scripts/audit/design-manual/scripts/capture-task.ts`**: provides `recordDesignShot`, `stitchDesignCapture` and the `RecordShotRequest` and `StitchRequest` types, used for the design-capture mode.
- **Other `tests/support/e2e/*` modules**: this file also imports `visual-task`, `a11y-task`, `admin-api-task`, `layout-task` and `touch-task` from `tests/support/e2e/`.

## Notes
- Cypress keeps only the last `before:browser:launch` handler, so all launch tweaks must be composed into the one handler.
- `@cypress/grep` v7 reads its options from `expose`, not `env`. A `CYPRESS_grepTags` variable is silently ignored.
- Retries apply only to `cypress run`. A test that passes on retry is still recorded through the flaky report.
- A spec that is only valid in one profile should open with `cy.skipUnlessLive()` rather than passing silently in the other.
- The live profile runs in a single Cypress process and is not sharded, because several browsers mutating the same live data would conflict.
- Viewport size is fixed because image dimensions are part of a visual diff, and baselines can't match across sizes.
