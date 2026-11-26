/**
 * Cypress configuration — every suite that needs a real browser.
 *
 * ── Two profiles over one set of specs ───────────────────────────────────────────────────────
 * The specs do not know which backend they are talking to. `cy.restore()` branches on the
 * `liveProfile` flag, so the same file runs against the demo backend (the default) or
 * against the real API — see the `test:e2e*` scripts.
 * A spec that only makes sense in one profile opens with `cy.skipUnlessLive()` rather than being
 * silently green in the other.
 *
 * ── Why the viewport is pinned here ──────────────────────────────────────────────────────────
 * Image dimensions are part of a visual diff, so a baseline recorded at one size can never match
 * another. Pinning it at the config level means no spec can drift by resizing.
 *
 * ── Node-side tasks ──────────────────────────────────────────────────────────────────────────
 * `cy.task` is the only way to run code with filesystem access: the browser cannot read the
 * committed baseline images, so the comparison itself lives in Node (`visual-task.ts`) and is
 * registered below.
 */
import { defineConfig } from 'cypress';
// @cypress/grep: keeps or skips tests by tag (`{ tags: '@smoke' }`) — see docs/build/live-e2e.md#tiers.
import { plugin as cypressGrepPlugin } from '@cypress/grep/plugin';
import { loadEnv } from 'vite';
import path from 'node:path';
// The live profile's description file, read by the `readScenarioFile` task below.
import { existsSync, readFileSync } from 'node:fs';
import {
    LIVE_SCENARIO_FILE,
    resolveBackendPath,
    resolveLiveResetCommand
} from './scripts/pairing/paired-backend-path';
import { ALL_SPEC_GLOBS } from './scripts/e2e/cypress-spec-globs';
import { compareSnapshot } from './tests/support/e2e/visual-task';
import { recordA11yViolations } from './tests/support/e2e/a11y-task';
import { adminApi, forgetAdminTokens, guestApi } from './tests/support/e2e/admin-api-task';
import type { A11yRecordRequest } from './tests/support/e2e/a11y-task';
import { recordLayoutFindings, type LayoutRecordRequest } from './tests/support/e2e/layout-task';
import { recordTouchFindings } from './tests/support/e2e/touch-task';
import {
    recordDesignShot,
    stitchDesignCapture,
    type RecordShotRequest,
    type StitchRequest
} from './scripts/audit/design-manual/scripts/capture-task';
import type { TouchRecordRequest } from './tests/support/e2e/touch-task';
import { flakyTestsIn, recordFlakyTests, resetFlakyReport } from './scripts/e2e/flaky-report';
import { recordSpecDuration } from './scripts/e2e/spec-durations';
import { deviceLogin, deviceRefresh, deviceRequest } from './scripts/e2e/device-session';
import { postPaymentWebhook } from './scripts/e2e/payment-webhook';
import { VIEWPORTS } from './scripts/e2e/viewports';
import { windowFor, withDesktopPointer, withWindowSize } from './scripts/e2e/browser-launch';
import { forgetLoginCodes, loginTotpCodeFor, totpCode } from './scripts/e2e/totp';
import { declaredStatuses } from './scripts/e2e/declared-statuses';
import { assertLiveRateLimitStore } from './scripts/e2e/live-rate-limit-guard';
import {
    SINGLE_PROCESS_SINK_PORT,
    startWebhookSink,
    verifiesStandardWebhook,
    type WebhookSink
} from './scripts/e2e/webhook-sink';
import { readWebhookTester } from './scripts/e2e/webhook-tester';

/*
 * `.env` into `process.env`, before anything below reads it. `loadEnv` answers with the file's
 * contents but does not export them, and `resolveBackendPath()`/`resolveLiveResetCommand()` read
 * the real environment — the same pair `scripts/pairing/check-spec-identity.ts` uses, so both agree about
 * which backend a checkout is paired with. Node's own loader; a missing `.env` is not an error,
 * because CI passes these as real variables.
 */
try {
    process.loadEnvFile();
} catch {
    /* no .env in this checkout */
}

/** Every variable of the local `.env` (`loadEnv` with an empty prefix loads all keys). */
const viteEnvironment = loadEnv('', process.cwd(), '');

/**
 * The webhook sink this process hosts (demo profile only), kept across `setupNodeEvents` calls:
 * `cypress open` re-runs it on a config change, and a second listener on the same port would fail.
 */
let webhookSink: Promise<WebhookSink> | undefined;

/**
 * The sink, started on first ask. The port is the one this process's backend was told about
 * (`E2E_WEBHOOK_SINK_PORT`, set per shard by `scripts/e2e/run-shards.ts`).
 */
const hostedWebhookSink = (): Promise<WebhookSink> => {
    webhookSink ??= startWebhookSink(
        Number(process.env.E2E_WEBHOOK_SINK_PORT ?? SINGLE_PROCESS_SINK_PORT)
    );
    return webhookSink;
};

/** Name shared with `cy.checkPageA11y()` in `tests/support/e2e/commands.ts`. */
const A11Y_REPORT_TASK = 'recordA11yViolations';

/** Where the a11y task writes its per-spec reports. */
const A11Y_REPORT_DIRECTORY = path.resolve('reports/a11y');

/** Name shared with `cy.checkLayout()` in `tests/support/e2e/layout-checks.ts`. */
const LAYOUT_REPORT_TASK = 'recordLayoutFindings';

/** Name shared with `cy.checkTouchReachable()` in `tests/support/e2e/touch.ts`. */
const TOUCH_REPORT_TASK = 'recordTouchFindings';

/** Where the touch task writes its per-spec reports. */
const TOUCH_REPORT_DIRECTORY = path.resolve('reports/touch');

/**
 * The Cypress config; `defineConfig` only adds typing and editor completion.
 * https://docs.cypress.io/app/references/configuration
 */
export default defineConfig({
    screenshotsFolder: 'tests/e2e/screenshots',
    videosFolder: 'tests/e2e/videos',
    downloadsFolder: 'tests/e2e/downloads',
    // A FIXED viewport, because a screenshot's size is part of what is being compared. Cypress'
    // default is 1000x660; pinning it here means a future default change cannot silently
    // invalidate every baseline.
    viewportWidth: VIEWPORTS.desktop.width,
    viewportHeight: VIEWPORTS.desktop.height,
    /*
     * One retry in `cypress run`, none in `cypress open`. A headless run shares one preview
     * server and one machine with three other shards, and the specs already wait on conditions
     * rather than durations — so a test that fails once and passes on retry is contention, not
     * a bug, and one retry is what separates the two. None when open: a developer watching a
     * test wants to see the first failure, not a green that hid it.
     *
     * A retry-pass is still reported — see the `after:spec` hook below and
     * `scripts/e2e/flaky-report.ts` — so contention that becomes a pattern is visible, not hidden.
     */
    retries: { runMode: 1, openMode: 0 },
    // `test:e2e:live` runs all specs in ONE Cypress process against one shared backend — it
    // cannot shard the way the demo profile does (see `scripts/e2e/run-shards.ts`), because
    // sharding would mean several browsers mutating the same live data at once. Without these,
    // a long single-session run accumulates DOM snapshots and browser state until Cypress's own
    // V8 heap aborts (`trap invalid opcode` in dmesg) partway through — `numTestsKeptInMemory`
    // caps the time-travel snapshot backlog and `experimentalMemoryManagement` forces GC between
    // tests. https://docs.cypress.io/app/references/troubleshooting#Cypress-crashes
    experimentalMemoryManagement: true,
    numTestsKeptInMemory: 5,
    /*
     * The tier filter. `E2E_GREP_TAGS=@smoke` runs only tests tagged `@smoke`; empty runs them all.
     * Read through `expose` because @cypress/grep v7 does, not `env` — a `CYPRESS_grepTags` variable
     * would be silently ignored. `E2E_GREP_TAGS` is set from `e2e-live.yml`'s `grep` input.
     * Syntax (space = OR, `+` = AND, `-` = NOT): https://github.com/cypress-io/cypress/tree/develop/npm/grep
     */
    expose: {
        grepTags: process.env.E2E_GREP_TAGS ?? '',
        grepFilterSpecs: true,
        /*
         * Capture mode: the module accessibility sweeps photograph their cases instead of running
         * axe (`npm run audit:design:capture`, `docs/build/design-review.md`). Read when a spec is
         * collected, because the matrix decides how many tests exist. Off in every other run.
         */
        designCapture: process.env.E2E_DESIGN_CAPTURE === 'true',
        // Comma-separated locale prefixes to add a phone shot for; `en,it` adds the Italian one.
        designCaptureLocales: process.env.E2E_DESIGN_CAPTURE_LOCALES ?? 'en'
    },
    e2e: {
        /**
         * Node-side hooks. `compareVisualSnapshot` is the image diff behind
         * `cy.compareSnapshot()` — it has to run here because the browser cannot read the
         * committed baseline files. See `tests/support/e2e/visual-task.ts`.
         */
        setupNodeEvents(on, config) {
            /*
             * A live run without the limiter's Redis URL fails hours in with a 429, so it
             * refuses to start instead — see `scripts/e2e/live-rate-limit-guard.ts`.
             */
            assertLiveRateLimitStore(
                config.env.liveProfile === true,
                process.env.NODE_RATE_LIMIT_REDIS_URL
            );
            /*
             * Retry-passes, recorded rather than lost to `retries` — see
             * `scripts/e2e/flaky-report.ts`. A sharded run resets the report once, before its
             * shards start (`E2E_SHARDED`); any other run resets it here, for itself.
             * https://docs.cypress.io/api/node-events/before-run-api
             * https://docs.cypress.io/api/node-events/after-spec-api
             */
            /*
             * The one `before:browser:launch` handler: Cypress keeps only the last registered, so
             * every launch tweak composes here (see `scripts/e2e/browser-launch.ts`).
             * The headless window must hold the tallest and widest viewport of the matrix, or a
             * viewport-sized screenshot is clipped to the default 1280x720 window. A headless
             * Chromium also gets a mouse to report, as Electron has one.
             * https://docs.cypress.io/api/node-events/browser-launch-api
             */
            on('before:browser:launch', (browser, launchOptions) =>
                withDesktopPointer(
                    browser,
                    withWindowSize(browser, launchOptions, windowFor(VIEWPORTS))
                )
            );
            on('before:run', () => {
                if (process.env.E2E_SHARDED !== 'true') resetFlakyReport();
            });
            on('after:spec', (spec, results) => {
                // `results` is undefined when the spec never ran — nothing to record then.
                // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- Cypress types it as always present, but documents it as absent for a skipped spec
                if (results) recordFlakyTests(flakyTestsIn(spec.relative, results.tests));
                // The shard balancer's real per-file weight, refreshed on every run instead
                // of frozen at whatever was measured once by hand — see `spec-durations.ts`.
                // `stats.duration` is typed optional even though `after:spec` always provides it
                // for a spec that ran; the fallback is unreachable in practice, not a real 0s spec.
                // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- same absent-on-skip case as above
                if (results)
                    recordSpecDuration({
                        spec: spec.relative,
                        seconds: Math.round((results.stats.duration ?? 0) / 1000)
                    });
            });

            on('task', {
                /**
                 * One authenticated admin call, made from Node — see
                 * `tests/support/e2e/admin-api-task.ts`. The e2e fixtures provision their own
                 * subjects through this rather than through `cy.request`, so the page's own
                 * session and refresh cookie are left exactly as the spec found them.
                 */
                adminApi: (request: Parameters<typeof adminApi>[0]) => adminApi(request),
                guestApi: (request: Parameters<typeof guestApi>[0]) => guestApi(request),
                /*
                 * A second device, server-side: a plain Node fetch carries no browser cookie jar,
                 * so the page's own refresh cookie — and which session counts as "current" — is
                 * left untouched. The spec keeps the returned device and hands it back to
                 * `deviceRefresh` / `deviceRequest` — see `scripts/e2e/device-session.ts`.
                 */
                deviceLogin: (credentials: Parameters<typeof deviceLogin>[0]) =>
                    deviceLogin(credentials),
                deviceRefresh: (device: Parameters<typeof deviceRefresh>[0]) =>
                    deviceRefresh(device),
                deviceRequest: (request: Parameters<typeof deviceRequest>[0]) =>
                    deviceRequest(request),
                /*
                 * Signs a payment-provider event and posts it to `/payments/webhook/fake`; answers the
                 * status. See `scripts/e2e/payment-webhook.ts`.
                 */
                postPaymentWebhook: (request: Parameters<typeof postPaymentWebhook>[0]) =>
                    postPaymentWebhook(request),
                /*
                 * The authenticator code for a TOTP secret, at a step relative to now — see
                 * `scripts/e2e/totp.ts`. Node-side, because the browser bundle carries no crypto
                 * library for it.
                 */
                totpCode: (request: Parameters<typeof totpCode>[0]) => totpCode(request),
                // A staff login's code: the earliest step no earlier login of this secret used.
                loginTotpCode: (request: { secret: string; apiUrl: string }) =>
                    loginTotpCodeFor(request.secret, request.apiUrl),
                // The staff bearers kept per account: a clock move ends their sessions on the backend.
                forgetAdminTokens,
                forgetLoginCodes: (request: { seededAt?: number } | null) => {
                    forgetAdminTokens();
                    return forgetLoginCodes(request?.seededAt);
                },

                /*
                 * The statuses the synced root `openapi.yaml` declares for one operation, so a
                 * stubbed failure can be refused when the server could never answer it.
                 * Read per call: a regenerate between runs is picked up.
                 */
                declaredStatuses: (request: { method: string; pathTemplate: string }) =>
                    declaredStatuses(
                        readFileSync(path.resolve('openapi.yaml'), 'utf8'),
                        request.method,
                        request.pathTemplate
                    ),
                /*
                 * The webhook sink this process hosts (demo profile): what arrived, and forget it.
                 * See `scripts/e2e/webhook-sink.ts`. Both ask for the sink, which starts it if the
                 * spec is the first to want one.
                 */
                webhookSinkRequests: () => hostedWebhookSink().then((sink) => sink.requests()),
                webhookSinkClear: () =>
                    hostedWebhookSink().then((sink) => {
                        sink.clear();
                        return null;
                    }),
                /*
                 * Whether a received delivery verifies under a signing secret the journey holds
                 * (a rotated one, say), not just the seeded one the sink checks. See
                 * `scripts/e2e/webhook-sink.ts`.
                 */
                webhookSignatureValid: (request: {
                    headers: Record<string, string>;
                    body: string;
                    secret: string;
                }) =>
                    verifiesStandardWebhook(
                        {
                            id: request.headers['webhook-id'],
                            timestamp: request.headers['webhook-timestamp'],
                            signature: request.headers['webhook-signature']
                        },
                        request.body,
                        request.secret
                    ),
                /*
                 * What the live profile's `webhook-tester` captured for a subscription's session.
                 * See `scripts/e2e/webhook-tester.ts`.
                 */
                webhookTesterRequests: (subscriptionUrl: string) =>
                    readWebhookTester(subscriptionUrl),
                compareVisualSnapshot: (options: Parameters<typeof compareSnapshot>[0]) =>
                    compareSnapshot(options),
                /*
                 * Every axe finding `cy.checkPageA11y()` saw, blocking or not, to
                 * `reports/a11y/<spec>.json` — see `tests/support/e2e/a11y-task.ts`. Gitignored
                 * under `reports/` and uploaded by CI, like the visual diffs.
                 */
                [A11Y_REPORT_TASK]: (request: A11yRecordRequest) =>
                    recordA11yViolations(request, A11Y_REPORT_DIRECTORY),
                /*
                 * Every layout finding `cy.checkLayout()` saw, accepted and advisory ones
                 * included, to `reports/a11y/<spec>.layout.json` — see `layout-task.ts`.
                 */
                [LAYOUT_REPORT_TASK]: (request: LayoutRecordRequest) =>
                    recordLayoutFindings(request, A11Y_REPORT_DIRECTORY),
                /*
                 * Every touch-reachability finding `cy.checkTouchReachable()` saw, to
                 * `reports/touch/<spec>.json` — see `tests/support/e2e/touch-task.ts`.
                 */
                [TOUCH_REPORT_TASK]: (request: TouchRecordRequest) =>
                    recordTouchFindings(request, TOUCH_REPORT_DIRECTORY),
                /*
                 * The Node half of `cy.captureDesign()`: stitch a page's screenshots into tiles,
                 * and keep its manifest row — see `scripts/audit/design-manual/scripts/capture-task.ts`.
                 */
                stitchDesignCapture: (request: StitchRequest) => stitchDesignCapture(request),
                recordDesignShot: (request: RecordShotRequest) => recordDesignShot(request),

                /*
                 * A line on the terminal from inside a spec, for the things that are worth
                 * knowing and not worth failing over — a mock reset that was slow but did
                 * finish, say.
                 *
                 * A task and not `cy.log` because the two go to different places: `cy.log`
                 * writes to the Cypress command log, which is read in `cypress open` and by
                 * nobody in `cypress run`. Warnings that only appear where nobody is looking
                 * train people to ignore the ones that do.
                 *
                 * Returns null because a task must return something serialisable; undefined
                 * makes Cypress fail the command.
                 */
                warn: (message: string) => {
                    console.warn(`[e2e] ${message}`);
                    return null;
                },

                /*
                 * What the LIVE backend's last reset said it seeded — the accounts and the row id
                 * behind each guarantee name. The demo profile asks `GET /__test/scenario`
                 * itself; a live run's reset command fetches that same answer into a file
                 * (`LIVE_RESET_COMMAND`'s `{describeTo}`), and this reads it back.
                 *
                 * `null` rather than a throw when the file is absent: a checkout with no
                 * `LIVE_RESET_COMMAND` never resets and so never describes itself, which is a
                 * supported configuration. `tests/support/e2e/scenario.ts` turns the `null` into
                 * an error naming the variable, at the moment a spec actually needs an account.
                 */
                readScenarioFile: () =>
                    existsSync(LIVE_SCENARIO_FILE)
                        ? (JSON.parse(readFileSync(LIVE_SCENARIO_FILE, 'utf8')) as unknown)
                        : null
            });

            /*
             * Reads `expose.grep*` (below) and, with `grepFilterSpecs`, drops specs that hold no
             * matching test, so a `@smoke` run does not open forty files to skip every test in them.
             * https://github.com/cypress-io/cypress/tree/develop/npm/grep
             */
            cypressGrepPlugin(config);
            return config;
        },
        /*
         * Two homes for the e2e specs, the same split the unit suite already makes (see
         * `vitest.config.ts`). A spec that exercises ONE domain lives inside it, at
         * `src/modules/<name>/tests/e2e/`, so `rm -rf src/modules/<name>` takes it along and no
         * orphan is left addressing routes that no longer exist. A spec that belongs to no single
         * domain — the shell, the locale layer, the accessibility sweep, the arcs that cross four
         * modules — stays central under `tests/e2e/specs/`, where a failure after a deletion is
         * correct signal rather than debris.
         *
         * A module's `tests/` folder is already outside `tsconfig.app.json`, the Vitest `include`
         * and the Stryker `mutate` list, so co-locating these costs no scoping changes to any of the
         * three. `tsconfig.cypress.json` is what claims them, which
         * is how they get Cypress' ambient types instead of the app's.
         *
         * The visual suite lives in `tests/e2e/visual/` and is run by its own script, deliberately
         * outside the sets the npm scripts name.
         *
         * Not because it is unimportant, but because it is the one suite whose failures are
         * sometimes environmental — font rendering differs between a developer's machine and a
         * CI container — and folding a suite like that into the main e2e run makes the main run
         * untrustworthy. Kept separate, a red visual run means "go and look at the picture",
         * which is exactly the response it should provoke.
         *
         * Every directory is in `specPattern` because Cypress intersects `--spec` WITH it —
         * a spec outside the pattern cannot be run even when named explicitly, and
         * `excludeSpecPattern` is applied to explicit `--spec` too. So the split is made by each
         * npm script naming the set it wants, not by the config hiding one of them.
         */
        specPattern: ALL_SPEC_GLOBS,
        supportFile: 'tests/support/e2e/e2e.ts',
        // Everything else about these tests lives under tests/e2e; Cypress' default would put the
        // upload fixtures in a `cypress/` folder at the repo root, alone.
        fixturesFolder: 'tests/e2e/fixtures',
        // Cypress' 4s default assumes a fast, idle machine. These specs run four shards against
        // one preview server and four demo backends, so the first assertion on a spec can be
        // queued behind three other browsers — and 4s is not enough under that contention.
        defaultCommandTimeout: 15_000,
        // 8085 sits in this repo's 8080-8099 host-port block.
        baseUrl: 'http://localhost:8085',
        /*
         * A real browser's user-agent, because Umami DISCARDS bot traffic and every browser
         * Cypress drives announces itself as one — Electron by default, `HeadlessChrome` under
         * `--browser chrome`. Umami answers 200 and records nothing, so the loss is silent.
         *
         * That takes both halves of the funnel down at once, not just the browser's: the API
         * forwards the caller's user-agent so its own events attribute to the same visitor, which
         * means a headless run makes the SERVER's events look like bot traffic too. Without this,
         * the analytics journey can prove nothing — and it is written to fail rather than pass when it
         * cannot see the browser's own events, so this line is what keeps that check honest.
         *
         * Not settable per-spec: the user-agent is fixed when the browser launches, so it belongs
         * here rather than beside the one spec that depends on it.
         */
        userAgent:
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        allowCypressEnv: false,
        env: {
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the env type declares the variable required, but a bare checkout has no .env to satisfy it
            apiUrl: viteEnvironment.VITE_API_URL ?? 'http://localhost:3000',
            // Which profile the specs are running against. Defaults to the demo profile (a
            // per-shard in-memory backend); `test:e2e:live` overrides it with
            // CYPRESS_liveProfile=true. Cypress maps any CYPRESS_* variable onto Cypress.env(),
            // which is more predictable here than relying on loadEnv to have picked up a
            // process-level override.
            liveProfile: false,
            // How the backend keeps people signed in (`NODE_SESSION_MODE`): `jwt`, the default, or
            // `cookie`. The demo shards boot their backends with the same value
            // (`scripts/e2e/run-shards.ts`); a live run exports both names itself.
            sessionMode: process.env.E2E_SESSION_MODE === 'cookie' ? 'cookie' : 'jwt',
            // Only used by the live profile: `cy.restore()` shells out to this checkout, through
            // `LIVE_RESET_COMMAND` below, to restore the seed scenario between tests. `BACKEND_PATH`
            // env override, or a sibling-checkout default, always resolved to an absolute path — see
            // scripts/pairing/paired-backend-path.ts, shared with scripts/pairing/check-spec-identity.ts so the two can
            // never silently disagree about which backend they mean.
            backendPath: resolveBackendPath(),
            // Only used by the live profile: the command `cy.restore()` shells out to. The two
            // paired backends expose the reset through different runners, so this is a command
            // rather than a script name — see scripts/pairing/paired-backend-path.ts. `null` when
            // LIVE_RESET_COMMAND is unset, and then the live profile does not reset at all.
            liveResetCommand: resolveLiveResetCommand() ?? null,
            // Only used by the live profile: where that reset command writes (`{describeTo}`)
            // the accounts and subject ids `tests/support/e2e/scenario.ts` then reads. The demo
            // profile asks `GET /__test/scenario` directly; a deployed backend never mounts it.
            liveScenarioFile: LIVE_SCENARIO_FILE,
            /*
             * Where the live profile reads its analytics back from. Both repos write into ONE
             * Umami website, and the analytics journey is the only thing that can prove each event
             * arrives once rather than twice — a claim no unit test on either side can make,
             * because neither can see what the other wrote.
             *
             * Defaults match the backend's compose stack (`UMAMI_PORT`, `UMAMI_WEBSITE_ID`,
             * `UMAMI_ADMIN_*` in its `.env-example`), so the spec needs no setup when the stack is
             * up. Overridable for a Umami that was not started from that compose file.
             */
            umamiUrl: process.env.UMAMI_URL ?? 'http://localhost:3080',
            /*
             * Only used by the live profile: the SMTP catcher the live backend mails into, read
             * over its HTTP API by `cy.emailTo()`. Empty when unset — a live run with no Mailpit
             * skips the mail-driven specs (`cy.skipUnlessMailbox()`) instead of failing them.
             */
            mailpitUrl: process.env.MAILPIT_URL ?? '',
            umamiWebsiteId: process.env.UMAMI_WEBSITE_ID ?? '00000000-0000-4000-8000-000000000001',
            umamiUser: process.env.UMAMI_ADMIN_USER ?? 'admin',
            umamiPassword: process.env.UMAMI_ADMIN_PASSWORD ?? 'umami',
            /*
             * Only the DIFF directory is configured. Baselines are resolved per spec, into a
             * `__snapshots__` folder beside it, so a module owns its own — see the `compareSnapshot`
             * command. Diffs stay central because they are throwaway output of a failed run:
             * gitignored under `reports/`, and uploaded from one place by CI.
             */
            visualDiffDirectory: path.resolve('reports/visual-diff'),
            // Flipped by `npm run test:e2e:visual:update` to re-record rather than compare.
            updateSnapshots: false
        }
    }
});
