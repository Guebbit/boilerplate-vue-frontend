---
source: cypress.config.ts
source_sha256: 5a9121443a4350c6a9b938d03deb6fa7077449e3e18c308c3da71c33b04299c5
context_sha256: 8b29f1cdcfdaa96a35fc6da190dad9cb690e88266df9df95366c19f870845675
generated_at: 2026-12-14T07:33:56.664500+00:00
model: claude-code:claude-sonnet-5-5
---

# cypress.config.ts

## Purpose
The Cypress configuration for every suite that needs a real browser. The same specs run in two profiles: the demo backend (the default) and the real API (the `liveProfile` flag, which `cy.restore()` branches on). The config pins the viewport, sets retry and memory behavior, wires up the tag filter, and registers the Node-side tasks that specs call through `cy.task`.

## Key elements
- **Default export (`defineConfig`)**: sets the screenshots, videos and downloads folders, the pinned viewport, retries, memory settings, `expose` values, and the `e2e.setupNodeEvents` hook.
- **Viewport**: `viewportWidth` and `viewportHeight` come from `VIEWPORTS.desktop`. Screenshot dimensions are part of the visual diff, so the size is fixed at the config level.
- **`retries`**: `{ runMode: 1, openMode: 0 }`. One retry in `cypress run` and none in `cypress open`.
- **`experimentalMemoryManagement: true` and `numTestsKeptInMemory: 5`**: avoid V8 heap aborts in the single-process `test:e2e:live` run.
- **`expose`**:
  - `grepTags` is read from `E2E_GREP_TAGS`, with `grepFilterSpecs: true`. It is read through `expose` because `@cypress/grep` v7 does, not `env`.
  - `designCapture` is set by `E2E_DESIGN_CAPTURE === 'true'`. It switches the module accessibility sweeps to photograph their cases instead of running axe.
  - `designCaptureLocales` is read from `E2E_DESIGN_CAPTURE_LOCALES` and defaults to `'en'`.
- **`setupNodeEvents`**:
  - Calls `assertLiveRateLimitStore` first.
  - Registers the single `before:browser:launch` handler, which composes `withWindowSize(windowFor(VIEWPORTS))` and `withDesktopPointer`.
  - Registers `before:run`, which resets the flaky report unless `E2E_SHARDED` is `'true'`.
  - Registers `after:spec`, which records flaky tests and per-spec durations.
  - Builds a `sharedTasks` object, beginning with an admin API task. The rest of it is not shown in the excerpt.
- **`process.loadEnvFile()`**: runs in a try/catch at load time, so a missing `.env` is not an error. `viteEnvironment` holds the `.env` contents loaded through Vite's `loadEnv`.
- **`hostedWebhookSink()`**: lazily starts one webhook sink per process on `webhookSinkPort()` and caches the promise in `webhookSink`.
- **Task and path constants**: `A11Y_REPORT_TASK`, `LAYOUT_REPORT_TASK` and `TOUCH_REPORT_TASK` name tasks that are shared with the `cy.*` commands. `A11Y_REPORT_DIRECTORY` is `reports/a11y` and `TOUCH_REPORT_DIRECTORY` is `reports/touch`.

## Relationships
- **`scripts/pairing/paired-backend-path.ts`**: supplies `LIVE_SCENARIO_FILE`, `resolveBackendPath` and `resolveLiveResetCommand`. These read the real environment, which is why `.env` is loaded first.
- **`scripts/e2e/cypress-spec-globs.ts`**: supplies `ALL_SPEC_GLOBS`.
- **`scripts/e2e/viewports.ts`**: supplies `VIEWPORTS` for the pinned viewport and for sizing the browser window.
- **`scripts/e2e/browser-launch.ts`**: supplies `windowFor`, `withWindowSize` and `withDesktopPointer` for the `before:browser:launch` handler.
- **`scripts/e2e/flaky-report.ts`**: supplies `flakyTestsIn`, `recordFlakyTests` and `resetFlakyReport`, used by `before:run` and `after:spec`.
- **`scripts/e2e/spec-durations.ts`**: supplies `recordSpecDuration`, which feeds the shard balancer's per-file weights.
- **`scripts/e2e/live-rate-limit-guard.ts`**: supplies `assertLiveRateLimitStore`, which refuses to start a live run without `NODE_RATE_LIMIT_REDIS_URL`.
- **`scripts/e2e/module-tasks.ts`**: supplies `withModuleTasks`, which adds each module's own tasks.
- **`scripts/e2e/webhook-sink.ts`**: supplies `startWebhookSink`, `verifiesStandardWebhook` and the `WebhookSink` type.
- **`scripts/e2e/webhook-tester.ts`**: supplies `readWebhookTester`.
- **`scripts/e2e/ports.ts`**: supplies `appOrigin`, `liveBackendPort` and `webhookSinkPort`.
- **`scripts/e2e/device-session.ts`**: supplies `deviceLogin`, `deviceRefresh` and `deviceRequest`.
- **`scripts/e2e/totp.ts`**: supplies `forgetLoginCodes`, `loginTotpCodeFor` and `totpCode`.
- **`scripts/e2e/declared-statuses.ts`**: supplies `declaredStatuses`.
- **`scripts/audit/design-manual/scripts/capture-task.ts`**: supplies `recordDesignShot`, `stitchDesignCapture` and their request types for design capture.

## Notes
- Cypress keeps only the last `before:browser:launch` handler, so every launch tweak must be composed into the single handler in this file.
- The headless window is sized to hold the largest viewport in the matrix. Otherwise, viewport-sized screenshots are clipped to the default 1280x720 window.
- The webhook sink is cached at module level because `cypress open` re-runs `setupNodeEvents` on a config change, and a second listener on the same port would fail.
- Specs that only make sense in one profile should open with `cy.skipUnlessLive()`. Otherwise they would pass without running in the other profile.
- The `after:spec` hook guards on `results` being undefined for skipped specs. The ESLint disable comments there record that Cypress types `results` as always present.
- `E2E_GREP_TAGS` is set from the `grep` input of `e2e-live.yml`. Setting `CYPRESS_grepTags` has no effect.
