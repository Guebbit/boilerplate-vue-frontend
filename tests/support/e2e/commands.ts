/// <reference types="cypress" />

import type { E2ERole } from '../scenario-description';
import { loadScenario, seedAccount } from './scenario';
import { withScenario } from '../../../scripts/e2e/reset-command';
import { asStub } from '../stub';
import { parseMailpitMessage, type MailedEmail } from '../../../scripts/e2e/mail-message';
import { answerChallengePage } from './login-challenge';
import { isContractMismatch } from '../../../scripts/e2e/contract-mismatch';
import type axe from 'axe-core';

/*
 * A demo restore empties the in-memory database and puts a scenario back inside the backend
 * process (`POST /__test/restore`, see the backend's `<paired-backend>/src/app/demo.ts`) — a replay of a copy that
 * process built at boot, measured in milliseconds. Budgeted generously anyway for a CI box under
 * load, since the FIRST restore of a process may still be building it.
 */
const DEMO_RESET_TIMEOUT_MS = 30_000;

/** Longest wait for the app shell to render after a visit. */
const APP_READY_TIMEOUT_MS = 15_000;

/**
 * A live reset shells out to the backend, which empties the database and then BUILDS the shop by
 * driving several hundred real requests through it — measured at ~5s locally, well up from the
 * row-inserting seeder it replaced. The budget keeps its headroom for a cold tsx start and a
 * slower CI disk.
 */
const LIVE_RESET_TIMEOUT_MS = 60_000;

/**
 * Adds this file's custom commands to Cypress's `Chainable` type.
 */
declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace -- Cypress's own typing contract: custom commands merge into its global namespace
    namespace Cypress {
        /**
         * The name belongs to the library being augmented, not to this codebase: declaration
         * merging only works against the exact interface it declares.
         */
        interface Chainable {
            /**
             * Put the backing data back to a named scenario, whichever profile is running.
             *
             * - demo profile (default): POSTs the backend's `/__test/restore`, which empties the
             *   in-memory database and replays the copy that process built at boot.
             * - live profile: runs the backend's own restore command, which rebuilds the real
             *   database and writes its description to a file. With no `LIVE_RESET_COMMAND` in
             *   `.env` there is no such command, and nothing is restored. Naming a scenario needs a
             *   `{scenario}` placeholder in that command, and throws without one.
             *
             * Either way the browser's HTTP cache is emptied too (Chromium only): `setCache` reads
             * such as `GET /products/facets` would otherwise replay the previous data.
             *
             * Both land on a scenario in the backend's own registry, which is why the same specs
             * work against either. Afterwards `cy.subjectId()` answers for the scenario just
             * restored — `blank` promises no rows at all, so a spec that restores it must make
             * whatever it asserts on.
             *
             * @param scenario - which scenario; omitted, the backend's own default (`shop`)
             */
            restore(scenario?: string): Chainable<void>;

            /**
             * Logs in through the real UI flow against the profile's backend.
             *
             * @param role - which seeded account; `user` by default
             */
            loginAs(role?: E2ERole): Chainable<void>;

            /**
             * Signs in without the UI: one `POST /account/login`, whose cookies land in the
             * browser's jar, plus the `isAuth` hint cookie the app reads to try a restore. The next
             * `cy.visit()` restores the session from the refresh cookie, as a returning visitor's
             * would. It exists for sweeps that sign in once per persona and walk many pages, where
             * the form's seconds add up. A journey about signing in uses `loginAs`.
             *
             * @param role - which seeded account; `user` by default
             */
            loginAsFast(role?: E2ERole): Chainable<void>;

            /**
             * Logs the current visitor out and a different one in, in the SAME tab and
             * without a `cy.visit()` reload — through the account menu's real logout, the nav
             * bar's own login link, and the login form, exactly as a visitor clicking through
             * would. `loginAs` always starts from `/en/login` via `cy.visit`, which is a fresh
             * page load and so never actually proves a same-tab handoff works: the session
             * store, the router guards and every locale-sensitive module's cache all have to
             * drop the first visitor's state on nothing more than the UI's own reactivity.
             *
             * @param role - which seeded account to log in as; `user` by default
             */
            switchUser(role?: E2ERole): Chainable<void>;

            /**
             * Starts counting API requests, so `settleNetwork()` can tell when the page has
             * finished loading. Call BEFORE `cy.visit()`: an intercept registered after the
             * navigation misses the requests the page fires on mount.
             */
            trackNetwork(): Chainable<void>;

            /**
             * Waits until no API request tracked by `trackNetwork()` is in flight, and stays so
             * for two consecutive polls. The answer to "has the page finished loading" that needs
             * no per-screen knowledge — the shell renders before any data arrives, so asserting
             * on the shell alone audits or photographs a loading state.
             */
            settleNetwork(): Chainable<void>;

            /**
             * Removes every transition and animation from the page.
             *
             * For a spec that asserts on a state an animation reveals — an overlay opening, a
             * tooltip appearing — rather than on the animation itself. Those assertions race the
             * transition, and lose it whenever the machine is loaded enough to render late.
             */
            freezeAnimations(): Chainable<void>;

            /**
             * Freezes everything that would make a screenshot differ between runs: the clock,
             * animations, the caret, and the dev-server overlay. Call before `compareSnapshot`.
             *
             * @param isoTime - the instant to freeze at; defaults to a fixed date
             */
            freezeForVisual(isoTime?: string): Chainable<void>;

            /**
             * Screenshots the viewport and compares it against the committed baseline in the
             * `__snapshots__` folder beside the spec. Creates the baseline when there is none.
             *
             * @param name - snapshot name, used for the baseline and diff filenames
             */
            compareSnapshot(name: string): Chainable<void>;

            /**
             * Runs axe against the page as it currently stands.
             *
             * Fails on `serious`/`critical` violations only; everything else is logged. See the
             * implementation for why the line is drawn there.
             *
             * @param context - short label for the log lines, e.g. the route under test
             */
            checkPageA11y(context?: string): Chainable<void>;

            /**
             * Skips the current test unless running against the live backend
             * (`npm run test:e2e:live`).
             *
             * Live-only cases open every `it()` with this: the full stack (real Redis, real
             * broker) is the live profile's whole point, and against the demo profile there is
             * nothing to assert, so the test is reported as skipped rather than faked green.
             */
            skipUnlessLive(): Chainable<void>;

            /**
             * Skips the current test unless running against the demo profile.
             *
             * The inverse of `skipUnlessLive`, for the flows that hinge on the demo outbox
             * (`/__test/emails`): against the live backend the emails leave through a real queue
             * a browser cannot read, so there is nothing to assert.
             */
            skipUnlessDemo(): Chainable<void>;

            /**
             * Skips the current test when no mailbox can be read: the live profile with no
             * Mailpit configured (`MAILPIT_URL`). The demo profile always has its outbox.
             *
             * For the flows that read a mailed code or link — they run in BOTH profiles when a
             * mailbox exists, which is what makes the live run prove real SMTP delivery.
             */
            skipUnlessMailbox(): Chainable<void>;

            /**
             * The newest email sent to an address: from the demo backend's `/__test/emails` outbox,
             * or — live — from Mailpit's HTTP API, read back into the same shape. Fails the test
             * when there is none; an empty inbox is an answer too.
             *
             * @param address - the recipient to look for
             * @param matches - keeps looking until an email passes it, for a flow that mails
             *  several times to one address (a sign-up's verify mail, then the order's); newest first
             */
            emailTo(address: string, matches?: MailFilter): Chainable<MailedEmail>;

            /**
             * The newest email whose subject contains some text, whoever it went to — for a mail
             * whose recipient is the deployment's own choice (the operator's contact mailbox), so
             * a spec cannot name the address. Polled like {@link emailTo}; fails when none comes.
             *
             * @param subject - text the subject must contain; make it unique to the story
             */
            emailAbout(subject: string): Chainable<MailedEmail>;

            /**
             * The subject of every email the profile's mailbox holds right now, newest first — for
             * an assertion that a mail was NOT sent, which has no email to read. Read it only
             * after a mail that was sent has arrived, so "nothing yet" cannot pass for "nothing".
             */
            sentSubjects(): Chainable<string[]>;

            /**
             * Follows a main-navigation entry from the desktop bar, by the path it links to.
             *
             * The bar is icon-only, so a label is the wrong handle: it is a tooltip and an
             * `aria-label`, translated. The `href` is what the entry IS, in every locale.
             *
             * @param path - locale-prefixed path, e.g. `/en/products`
             */
            navigateTo(path: string): Chainable<void>;

            /**
             * Follows an entry folded into one of the app bar's menus — the signed-in visitor's
             * account menu or the administration menu — by the path it links to.
             *
             * @param menu - which menu holds the entry
             * @param path - locale-prefixed path, e.g. `/en/cart`
             */
            navigateViaMenu(menu: 'account' | 'admin', path: string): Chainable<void>;

            /** Ends the session through the account menu, as a visitor would. */
            logout(): Chainable<void>;

            /** Opens the cart through its pinned nav button, beside the account menu. */
            goToCart(): Chainable<void>;

            /**
             * The (only) textarea inside a `data-test` field wrapper — Vuetify nests its actual
             * `<textarea>` under the wrapper the app names, so every caller repeated the same
             * `.first()`.
             *
             * @param testId - the wrapper's `data-test` value, e.g. `contact-message`
             */
            textareaIn(testId: string): Chainable<JQuery<HTMLTextAreaElement>>;

            /**
             * From the cart, picks a shipping method and checks out — the sequence every spec
             * that buys something for real repeats.
             *
             * @param method - the method's `data-test` suffix, e.g. `express`, `standard`, `pickup`
             */
            checkoutWith(method: string): Chainable<void>;

            /**
             * Opens a Vuetify select/autocomplete through its activator and picks the option
             * matching `label` — by ARIA role rather than a Vuetify implementation class, since
             * the overlay renders outside the field itself.
             *
             * @param activatorSelector - the field that opens the overlay when clicked
             * @param label - the option's visible label, matched with `cy.contains`
             */
            pickOption(activatorSelector: string, label: string | RegExp): Chainable<void>;

            /**
             * Submits the order page's payment panel with one of the demo provider's methods.
             *
             * The panel has no card field — a live provider tokenises the card in its own iframe
             * and this app never sees the number — so a spec picks a method by the label the
             * picker shows for it.
             *
             * @param label - the option's visible label, e.g. `Card that pays`
             */
            payWith(label: string): Chainable<void>;

            /**
             * Types the 2FA code the backend just mailed into the field a selector names.
             *
             * The code is read back out of the mailbox rather than assumed — every 2FA surface
             * that collects a mailed code goes through here, so none of them re-derives how the
             * `code:` line is spelled. Open the caller's own `it()` with `cy.skipUnlessMailbox()`.
             *
             * @param address - the account the code was mailed to
             * @param selector - the code field to type into, e.g. `[data-test=...]`
             */
            typeMailedTwoFactorCode(address: string, selector: string): Chainable<void>;

            /**
             * Arms email as a second factor on the SIGNED-IN account, through the real profile UI
             * — visits `/en/profile`, adds the method, reads the mailed code from the mailbox,
             * confirms, and clears the one-time backup-codes screen. Open the caller's own `it()`
             * with `cy.skipUnlessMailbox()`.
             *
             * @param email - the signed-in account's own address, to look the code up by
             */
            enrollEmailTwoFactor(email: string): Chainable<void>;
        }
    }
}

export { byTemplate, inLocale } from '../../../scripts/e2e/mail-filters';

/** Which of an address's emails a spec means — see `emailTo`'s `matches`. */
export type MailFilter = (email: MailedEmail) => boolean;

/** Mirrors `DemoOutboxEmail` in the backend's `<paired-backend>/scenarios/support/doubles/mail-outbox.ts`. */
export interface DemoOutboxEmail {
    to: string;
    subject: string;
    template: string;
    locale?: string;
    token?: string;
    lines?: string[];
    attachments?: string[];
}

/**
 * `cy.exec` defaults to `failOnNonZeroExit: true`, so a failed seed already fails the test —
 * no extra assertion on the exit code is needed.
 */
const resetLiveDatabase = (command: string) =>
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Cypress 15.21 deprecates `cy.exec` for `cy.task`; follow-up: replace with a cy.task when moving to Cypress 16 (cy.exec is removed there)
    cy.exec(command, {
        timeout: LIVE_RESET_TIMEOUT_MS
    });

/**
 * Empties the browser's HTTP cache, which a database restore does not touch.
 *
 * `GET /products/facets` (and every other `setCache` read) answers with
 * `Cache-Control: public, max-age=<ttl>`, so the browser replays the PREVIOUS spec's facets for up
 * to an hour after the data under them is gone. A retry, or the next spec, must start clean.
 *
 * Chromium DevTools Protocol `Network.clearBrowserCache`, sent through Cypress' own channel:
 * https://chromedevtools.github.io/devtools-protocol/tot/Network/#method-clearBrowserCache
 * https://docs.cypress.io/api/cypress-api/automation
 * Chromium-family only (Electron included); another browser has no such channel and is skipped.
 */
const clearBrowserHttpCache = () =>
    Cypress.isBrowser({ family: 'chromium' })
        ? cy.wrap(
              Cypress.automation('remote:debugger:protocol', {
                  command: 'Network.clearBrowserCache'
              }),
              { log: false }
          )
        : cy.log('restore: this browser has no cache-clearing channel — HTTP cache kept');

/*
 * `window.__APP_CONFIG` is how one built bundle serves many backends: each shard owns its own
 * demo API (see scripts/e2e/run-shards.ts), and `src/infrastructure/runtime-config.ts` reads this
 * override before falling back to the baked VITE_API_URL — the same object a running container's
 * `config.js` sets, so e2e exercises the production read path rather than a test-only global.
 * Injected from `window:before:load` rather than a `cy.visit` overwrite, because the hook fires
 * for EVERY page load — `cy.reload()` and app-initiated navigations included — while an overwrite
 * covers only the visits Cypress itself issues. The sessions specs found that hole: their
 * `cy.reload()` booted the app pointed at a backend a different shard owned.
 *
 * The value is captured in a `before` hook because `allowCypressEnv: false` makes the env
 * readable only through the stateful `cy.env()` command, which cannot run inside an event
 * handler.
 */
let injectedApiUrl: string | undefined;

before(() => {
    cy.env(['apiUrl']).then(({ apiUrl }) => {
        injectedApiUrl = String(apiUrl);
    });
});
Cypress.on('window:before:load', (contentWindow) => {
    /**
     * `TOURS_ENABLED: 'false'`: a first-login tour would cover the screen in every spec. Only
     * the tours journey turns it back on, from its own `cy.visit` `onBeforeLoad`, which runs after this.
     */
    if (injectedApiUrl !== undefined)
        (
            contentWindow as Cypress.AUTWindow & {
                __APP_CONFIG?: { API_URL?: string; TOURS_ENABLED?: string };
            }
        ).__APP_CONFIG = { API_URL: injectedApiUrl, TOURS_ENABLED: 'false' };
});

/**
 * Fails the running test on any contract mismatch the page logs. The e2e bundle rejects the
 * call (`VITE_CONTRACT_THROW`), but a store swallows the rejection and a background poll or an
 * SSE frame has no caller, so without this a mismatch only shows up as an unrelated assertion
 * timing out. Wraps `console.error` only, never `warn`.
 *
 * The throw is deferred to the page's own `setTimeout`: a throw inside `console.error` would
 * unwind the app's logger, while an uncaught page error is what `uncaught:exception` (e2e.ts)
 * turns into a failure of the test that is running.
 */
Cypress.on('window:before:load', (contentWindow) => {
    const originalError = contentWindow.console.error.bind(contentWindow.console);
    contentWindow.console.error = (...parameters: unknown[]) => {
        originalError(...parameters);
        if (!isContractMismatch(parameters)) return;
        contentWindow.setTimeout(() => {
            throw new Error(String(parameters[0]));
        }, 0);
    };
});

/**
 * `allowCypressEnv: false` in cypress.config.ts disables `Cypress.env()`, so the profile flag is
 * read through the stateful `cy.env()` API instead.
 *
 * The three branches below yield different `Chainable<T>` types (`Response`, `null`, `Exec`), and
 * `.then()`'s overloads only collapse a callback's return into `Chainable<S>` for a SINGLE `S` —
 * a union of different `Chainable<...>` wrappers comes back as `Chainable<Chainable<...> | ...>`
 * instead. Answered through the repo's one sanctioned seam, same as `visitAndAwaitApp` below.
 */
Cypress.Commands.add(
    'restore',
    asStub<Cypress.CommandFn<'restore'>>((scenario?: string) =>
        cy
            .env(['liveProfile', 'liveResetCommand', 'apiUrl', 'mailpitUrl'])
            .then(({ liveProfile, liveResetCommand, apiUrl, mailpitUrl }) => {
                if (liveProfile !== true)
                    /**
                     * The demo backend restores itself in-process; a plain request is all it
                     * takes, and a non-2xx already fails the test. No `scenario` in the body
                     * means the backend's own default.
                     */
                    return cy.request({
                        method: 'POST',
                        url: `${String(apiUrl)}/__test/restore`,
                        body: scenario === undefined ? {} : { scenario },
                        timeout: DEMO_RESET_TIMEOUT_MS
                    });
                /**
                 * No LIVE_RESET_COMMAND in this checkout's `.env`, so there is nothing to shell
                 * out to: the specs run against the live database as they find it. Logged rather
                 * than silent, because a spec that assumed a seed dataset fails later and
                 * elsewhere.
                 */
                if (typeof liveResetCommand !== 'string' || liveResetCommand === '')
                    return cy.log('restore: LIVE_RESET_COMMAND is unset — not restoring');
                /**
                 * The live mailbox is emptied with the database, as the demo outbox is: a spec
                 * must never read the previous spec's mail to the same seed address.
                 * https://mailpit.axllent.org/docs/api-v1/view.html#delete-/api/v1/messages
                 */
                if (mailpitUrl)
                    cy.request({ method: 'DELETE', url: `${String(mailpitUrl)}/api/v1/messages` });
                return resetLiveDatabase(withScenario(liveResetCommand, scenario));
            })
            // A replayed `GET /products/facets` would still carry the old data's chips.
            .then(() => clearBrowserHttpCache())
            /**
             * A demo restore reset the replay mark of every authenticator code too; a live reseed
             * did not, and its own staff logins spent the current step.
             */
            .then(() => cy.env(['liveProfile']))
            .then(({ liveProfile }) =>
                cy.task(
                    'forgetLoginCodes',
                    liveProfile === true ? { seededAt: Date.now() } : null,
                    { log: false }
                )
            )
            /**
             * Re-read rather than kept: a different scenario promises different rows, and
             * under the live profile the reset that just ran is what WROTE the description.
             */
            .then(() => loadScenario())
            .then(() => undefined)
    )
);

/**
 * After every `cy.visit()`, wait until the app has fully bootstrapped: Vue mounted and the
 * initial router navigation resolved.
 *
 * ── Why `_appReady` alone is not enough ───────────────────────────────────────────────────────
 * `_appReady` is set on `window` by `src/main.ts` once the app has booted, and the outgoing
 * `window` survives right up to the moment the new document commits. So on the SECOND visit
 * inside a test, a wait for `_appReady` can look at the OUTGOING page — which set the flag long
 * ago — see `true`, and resolve before the new page has started loading. Every command that
 * follows then runs against the *previous* screen.
 *
 * ── Why the outgoing window is marked, rather than the incoming one stamped ───────────────────
 * The distinction has to be made on a window we are certain to reach. Marking the INCOMING
 * document means `onBeforeLoad`, which Cypress fires only for the page load it initiates itself:
 * any document arriving another way carries no mark, and an assertion demanding one can then
 * never pass — it burns the full timeout and fails with "expected undefined to equal <token>"
 * even though the app is sitting there perfectly healthy.
 *
 * Marking the OUTGOING window has no such hole. `_supersededByVisit` is set on whatever is
 * currently loaded, immediately before the visit is issued, and the wait then asks only that the
 * window it sees is *not* that one and *is* ready. A fresh document has the property absent,
 * whoever loaded it, so the guard recognises the new page instead of hanging on it.
 *
 * ── Why this is worth guarding so carefully ──────────────────────────────────────────────────
 * A stale window is close to invisible to an ordinary assertion, because `cy.get()` retries: the
 * page swaps underneath it and the assertion passes a beat later. It is fully visible to anything
 * that reads the page ONCE — a screenshot, `cy.document()`, `location.href` — which is why the
 * visual and accessibility specs are the ones that depend on this being right.
 */
/**
 * The replacement `visit`, written against the overload Cypress actually calls it with.
 *
 * `Cypress.Commands.overwrite` types its callback's arguments as
 * `Parameters<Chainable['visit']>`, and TypeScript resolves that to the LAST `visit`
 * overload — the single `{ url, ...options }` object. What arrives here is the FIRST,
 * `visit(url, options)`. So the parameters are declared as the two they really are, and the
 * one assertion below hands the function over as the shape `overwrite` insists on.
 *
 * @param originalFunction - Cypress' own `visit`, called once with both arguments untouched.
 * @param url - Where to go, as every caller in this repo passes it.
 * @param options - Visit options, forwarded verbatim.
 */
const visitAndAwaitApp = (
    originalFunction: (url: string, options?: Partial<Cypress.VisitOptions>) => void,
    url: string,
    options?: Partial<Cypress.VisitOptions>
) => {
    /**
     * Enqueued before the visit below, so it always runs against the page being navigated away
     * from. `log: false` because one of these per visit would double the length of the command log.
     */
    cy.window({ log: false }).then((outgoingWindow) => {
        (
            outgoingWindow as Cypress.AUTWindow & { _supersededByVisit?: boolean }
        )._supersededByVisit = true;
    });

    /**
     * Options are passed through untouched — the `__APP_CONFIG` injection lives in the
     * `window:before:load` hook below, so a caller's own `onBeforeLoad` reaches Cypress
     * exactly as they wrote it.
     */
    originalFunction(url, options);

    cy.window({ timeout: APP_READY_TIMEOUT_MS }).should((contentWindow) => {
        const marked = contentWindow as Cypress.AUTWindow & {
            _supersededByVisit?: boolean;
            _appReady?: boolean;
        };
        expect(
            marked._supersededByVisit,
            'the visited page is the current one, not the previous'
        ).to.not.equal(true);
        expect(marked._appReady, 'the app has finished bootstrapping').to.equal(true);
    });
};

/**
 * The overload mismatch documented on `visitAndAwaitApp`, answered at the boundary through the
 * repo's one sanctioned seam, so the function body above stays fully type-checked.
 */
Cypress.Commands.overwrite(
    'visit',
    asStub<Cypress.CommandFnWithOriginalFn<'visit'>>(visitAndAwaitApp)
);

/*
 * ── WHY EVERY `.type()` AND `.clear()` IN THE SPECS IS PRECEDED BY `.should('not.be.disabled')` ──
 *
 * `cy.get()` retries until an element EXISTS. `.type()` and `.clear()` do not retry: they run the
 * moment the selector resolves, and both fail outright against a disabled field rather than waiting
 * for it. A form rendered in its loading state is therefore a valid `cy.get()` target and an invalid
 * one to type into — so the spec fails with "targeted a disabled element" on a slow machine and
 * passes on a fast one.
 *
 * `.should()` DOES retry, so asserting the field is enabled converts that race into a wait. This is
 * Cypress' documented "assert, then act": Playwright waits for actionability on its own, Cypress
 * checks visibility and occlusion but treats `disabled` as an immediate error, so the wait has to be
 * written down.
 *
 * `cy.visit` is overwritten below to wait for `_appReady`, which covers BOOTSTRAP — Vue mounted,
 * `router.isReady()` resolved (`src/main.ts`). It cannot cover a view's own async state, so
 * a field can still be disabled after the app is ready. That gap is what these assertions close.
 *
 * Applied to every call rather than only where a failure was seen, so that no reader has to work out
 * why one line is guarded and its neighbour is not — and so the next spec is written by copying one
 * that already is. Overwriting `type` globally to do this is NOT an option: `cy.clear()` is
 * implemented by invoking `type`, so a Cypress command called from inside that overwrite errors with
 * "you returned a promise from a command while also invoking one or more cy commands".
 */

/**
 * A regular `function`, not an arrow, so `this` is Mocha's test context and `this.skip()` works.
 * A `.then()` callback that returns nothing types as "subject unchanged" — `Chainable<{
 * liveProfile: ... }>`, not `Chainable<void>` — so this goes through the same seam as
 * `restore` above.
 */
Cypress.Commands.add(
    'skipUnlessLive',
    asStub<Cypress.CommandFn<'skipUnlessLive'>>(function skipUnlessLive(this: Mocha.Context) {
        return cy.env(['liveProfile']).then(({ liveProfile }) => {
            if (liveProfile !== true) this.skip();
        });
    })
);

// Same shape as `skipUnlessLive`, inverted; same reason for the regular `function` and the seam.
Cypress.Commands.add(
    'skipUnlessDemo',
    asStub<Cypress.CommandFn<'skipUnlessDemo'>>(function skipUnlessDemo(this: Mocha.Context) {
        return cy.env(['liveProfile']).then(({ liveProfile }) => {
            if (liveProfile === true) this.skip();
        });
    })
);

// Same shape and seam as `skipUnlessDemo`: a regular `function`, so `this.skip()` works.
Cypress.Commands.add(
    'skipUnlessMailbox',
    asStub<Cypress.CommandFn<'skipUnlessMailbox'>>(function skipUnlessMailbox(this: Mocha.Context) {
        return cy.env(['liveProfile', 'mailpitUrl']).then(({ liveProfile, mailpitUrl }) => {
            if (liveProfile === true && !mailpitUrl) this.skip();
        });
    })
);

/**
 * Retries `attempt` until it finds something, waiting 500ms between tries — the one poll loop
 * {@link demoOutboxEmailTo} and {@link mailpitEmailTo} both need, since neither outbox
 * tells the browser when a send has landed.
 *
 * @param attempt - One lookup try; `undefined` means "not there yet".
 * @param maxAttempts - How many tries before failing the assertion named by `subject`.
 * @param subject - What is being searched for, named in the failure message.
 * @param tried - How many polls came before this one.
 */
const pollUntilFound = <T>(
    attempt: () => Cypress.Chainable<T | undefined>,
    maxAttempts: number,
    subject: string,
    tried = 0
): Cypress.Chainable<T> =>
    attempt().then((found): Cypress.Chainable<T> => {
        /**
         * Both branches return a Chainable, never a bare value: mixing the two makes Cypress's
         * `.then` typing infer `Chainable<Chainable<T>>` instead of flattening, since it can no
         * longer tell this call always resolves to one T.
         */
        if (found !== undefined) return cy.wrap<T>(found);
        expect(tried, subject).to.be.lessThan(maxAttempts);
        // eslint-disable-next-line cypress/no-unnecessary-waiting -- delivery has no event the browser can wait on
        return cy.wait(500).then(() => pollUntilFound(attempt, maxAttempts, subject, tried + 1));
    });

/** How many times the demo outbox is polled before giving up — mirrors `MAILPIT_ATTEMPTS` below. */
const DEMO_OUTBOX_ATTEMPTS = 20;

/**
 * The demo outbox, polled: a send that attaches an invoice (`sendOrderPlacedEmail`) enqueues the
 * mail only once its own PDF render has finished, which can outlast the checkout response by more
 * than one HTTP round trip — a single un-retried read can beat the enqueue and find nothing.
 * Same poll shape as {@link mailpitEmailTo} below, for the same reason.
 *
 * @param address - the recipient
 * @param matches - which of the address's emails counts; the outbox is newest first
 */
const demoOutboxEmailTo = (address: string, matches: MailFilter): Cypress.Chainable<MailedEmail> =>
    pollUntilFound<DemoOutboxEmail>(
        () =>
            cy
                .env(['apiUrl'])
                .then(({ apiUrl }) => cy.request(`${String(apiUrl)}/__test/emails`))
                .then((response): Cypress.Chainable<DemoOutboxEmail | undefined> => {
                    const { emails } = response.body as { emails: DemoOutboxEmail[] };
                    return cy.wrap(emails.find((email) => email.to === address && matches(email)));
                }),
        DEMO_OUTBOX_ATTEMPTS,
        `an email to ${address} in the demo outbox`
        // `DemoOutboxEmail` mirrors `MailedEmail`'s shape exactly (see the interface below).
    ).then((email) => cy.wrap<MailedEmail>(email));

/** How long a live send may take to reach Mailpit — SMTP is asynchronous, the outbox is not. */
const MAILPIT_ATTEMPTS = 20;

/**
 * One Mailpit message, read in full and parsed into the outbox shape.
 *
 * @param mailpitUrl - Mailpit's HTTP root
 * @param address - the recipient it was found for
 * @param id - Mailpit's id for the message
 */
const readMailpitMessage = (
    mailpitUrl: string,
    address: string,
    id: string
): Cypress.Chainable<MailedEmail> =>
    cy
        .request(`${mailpitUrl}/api/v1/message/${id}`)
        .then((message) =>
            parseMailpitMessage(address, message.body as Parameters<typeof parseMailpitMessage>[1])
        );

/**
 * The first of `ids`, read in order, that `matches` — or `undefined` when none does (yet).
 *
 * @param mailpitUrl - Mailpit's HTTP root
 * @param address - the recipient
 * @param ids - message ids, newest first
 * @param matches - which email the caller means
 */
const firstMailpitMatch = (
    mailpitUrl: string,
    address: string,
    ids: string[],
    matches: MailFilter
): Cypress.Chainable<MailedEmail | undefined> => {
    const [next, ...rest] = ids;
    if (next === undefined) return cy.wrap<MailedEmail | undefined>(undefined);
    return readMailpitMessage(mailpitUrl, address, next).then((email) =>
        matches(email)
            ? cy.wrap<MailedEmail | undefined>(email)
            : firstMailpitMatch(mailpitUrl, address, rest, matches)
    );
};

/**
 * The newest Mailpit message to an address that passes `matches`, polled: the send leaves the
 * backend and arrives in Mailpit a moment later, and nothing tells the browser when. Mailpit's
 * search answers newest first. https://mailpit.axllent.org/docs/api-v1/
 *
 * @param mailpitUrl - Mailpit's HTTP root, e.g. `http://localhost:8025`
 * @param address - the recipient
 * @param matches - which of the address's emails counts
 */
const mailpitEmailTo = (
    mailpitUrl: string,
    address: string,
    matches: MailFilter
): Cypress.Chainable<MailedEmail> =>
    pollUntilFound<MailedEmail>(
        () =>
            cy
                .request(
                    `${mailpitUrl}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`
                )
                .then((response) =>
                    firstMailpitMatch(
                        mailpitUrl,
                        address,
                        (response.body as { messages: { ID: string }[] }).messages.map(
                            ({ ID }) => ID
                        ),
                        matches
                    )
                ),
        MAILPIT_ATTEMPTS,
        `an email to ${address} in Mailpit`
    );

// Profile-aware: the demo outbox, or the live stack's Mailpit — see the declaration above.
Cypress.Commands.add('emailTo', (address: string, matches: MailFilter = () => true) =>
    cy
        .env(['liveProfile', 'mailpitUrl'])
        .then(({ liveProfile, mailpitUrl }) =>
            liveProfile === true
                ? mailpitEmailTo(String(mailpitUrl), address, matches)
                : demoOutboxEmailTo(address, matches)
        )
);

/**
 * The demo outbox's whole content, newest first.
 */
const demoOutboxAll = (): Cypress.Chainable<DemoOutboxEmail[]> =>
    cy
        .env(['apiUrl'])
        .then(({ apiUrl }) => cy.request(`${String(apiUrl)}/__test/emails`))
        .then((response) => (response.body as { emails: DemoOutboxEmail[] }).emails);

/** What Mailpit's message list carries per message — see `GET /api/v1/messages`. */
interface MailpitListed {
    ID: string;
    Subject: string;
}

/**
 * Mailpit's message list, newest first. https://mailpit.axllent.org/docs/api-v1/
 *
 * @param mailpitUrl - Mailpit's HTTP root
 */
const mailpitAll = (mailpitUrl: string): Cypress.Chainable<MailpitListed[]> =>
    cy
        .request(`${mailpitUrl}/api/v1/messages?limit=200`)
        .then((response) => (response.body as { messages: MailpitListed[] }).messages);

/**
 * The newest Mailpit message whose subject contains `subject`, read in full, polled.
 *
 * @param mailpitUrl - Mailpit's HTTP root
 * @param subject - text the subject must contain
 */
const mailpitEmailAbout = (mailpitUrl: string, subject: string): Cypress.Chainable<MailedEmail> =>
    pollUntilFound<MailedEmail>(
        () =>
            mailpitAll(mailpitUrl).then((messages): Cypress.Chainable<MailedEmail | undefined> => {
                const found = messages.find((message) => message.Subject.includes(subject));
                if (!found) return cy.wrap<MailedEmail | undefined>(undefined);
                return cy.request(`${mailpitUrl}/api/v1/message/${found.ID}`).then((response) => {
                    const body = response.body as Parameters<typeof parseMailpitMessage>[1] & {
                        To: { Address: string }[];
                    };
                    return cy.wrap<MailedEmail | undefined>(
                        parseMailpitMessage(body.To[0]?.Address ?? '', body)
                    );
                });
            }),
        MAILPIT_ATTEMPTS,
        `an email about "${subject}" in Mailpit`
    );

/**
 * The newest demo-outbox email whose subject contains `subject`, polled.
 *
 * @param subject - text the subject must contain
 */
const demoOutboxEmailAbout = (subject: string): Cypress.Chainable<MailedEmail> =>
    pollUntilFound<DemoOutboxEmail>(
        () =>
            demoOutboxAll().then((emails) =>
                cy.wrap(emails.find((email) => email.subject.includes(subject)))
            ),
        DEMO_OUTBOX_ATTEMPTS,
        `an email about "${subject}" in the demo outbox`
    ).then((email) => cy.wrap<MailedEmail>(email));

Cypress.Commands.add('emailAbout', (subject: string) =>
    cy
        .env(['liveProfile', 'mailpitUrl'])
        .then(({ liveProfile, mailpitUrl }) =>
            liveProfile === true
                ? mailpitEmailAbout(String(mailpitUrl), subject)
                : demoOutboxEmailAbout(subject)
        )
);

Cypress.Commands.add('sentSubjects', () =>
    cy
        .env(['liveProfile', 'mailpitUrl'])
        .then(({ liveProfile, mailpitUrl }) =>
            liveProfile === true
                ? mailpitAll(String(mailpitUrl)).then((messages) =>
                      messages.map(({ Subject }) => Subject)
                  )
                : demoOutboxAll().then((emails) => emails.map(({ subject }) => subject))
        )
);

/**
 * Navigation through the chrome, by `href` rather than by label — see the declarations above.
 *
 * The drawer holds the same links, hidden at desktop widths, so the visible one is the target.
 */
Cypress.Commands.add('navigateTo', (path: string) => {
    cy.get(`header nav a[href="${path}"]`).filter(':visible').first().click();
});

/** The menu button each `navigateViaMenu` target opens first. */
const MENU_ACTIVATOR = { account: '[data-test=user-menu]', admin: '[data-test=admin-menu]' };

Cypress.Commands.add('navigateViaMenu', (menu: 'account' | 'admin', path: string) => {
    cy.get(MENU_ACTIVATOR[menu]).click();
    cy.get(`[role=menu] a[href="${path}"]`).should('be.visible').click();
});

/**
 * The cart is a pinned bar entry rather than a menu item — see `AppNavPinnedButton`'s
 * `data-test="pinned-<name>"` convention in `AppNavigation.vue`.
 */
Cypress.Commands.add('goToCart', () => {
    cy.get('[data-test=pinned-Cart]').click();
});

Cypress.Commands.add('textareaIn', (testId: string) =>
    cy.get<HTMLTextAreaElement>(`[data-test=${testId}] textarea`).first()
);

Cypress.Commands.add('checkoutWith', (method: string) => {
    cy.get('[data-test=shipping-selector]').should('exist');
    cy.get(`[data-test=shipping-method-${method}]`).click();
    cy.get('[data-test=cart-checkout]').click();
});

/**
 * Vuetify renders a select's options into an overlay outside the field, so the option is clicked
 * by role rather than inside the activator.
 */
Cypress.Commands.add('pickOption', (activatorSelector: string, label: string | RegExp) => {
    cy.get(activatorSelector).should('exist').click();
    cy.get('[role=listbox] [role=option]').contains(label).click();
});

Cypress.Commands.add('payWith', (label: string) => {
    cy.pickOption('[data-test=payment-method-select]', label);
    cy.get('[data-test=payment-submit]').should('not.be.disabled').click();
});

Cypress.Commands.add('logout', () => {
    cy.get(MENU_ACTIVATOR.account).click();
    cy.get('[role=menu] [data-test=logout]').should('be.visible').click();
});

/** The prefix the demo outbox spells a mailed 2FA code with, in its `lines` array. */
const TWO_FACTOR_CODE_PREFIX = 'code: ';

Cypress.Commands.add('typeMailedTwoFactorCode', (address: string, selector: string) => {
    /**
     * Only a mail that carries a code: the change notice sent after an enrollment lands in the
     * same inbox, and is the newest one until the next code arrives.
     */
    cy.emailTo(address, (mail) =>
        Boolean(mail.lines?.some((line) => line.startsWith(TWO_FACTOR_CODE_PREFIX)))
    ).then((sent) => {
        const codeLine = sent.lines?.find((line) => line.startsWith(TWO_FACTOR_CODE_PREFIX));
        /**
         * Asserted rather than asserted-away: without the line there is no code to type, and a
         * silent `undefined` here would fail later as an unrelated "wrong code".
         */
        expect(codeLine, 'a `code:` line in the mailed 2FA variables').to.be.a('string');
        cy.get(selector).type(String(codeLine).slice(TWO_FACTOR_CODE_PREFIX.length));
    });
});

/**
 * Asserts which template an email was rendered from — where that is knowable. The demo outbox
 * records the name; an SMTP inbox receives only the rendered message, so against the live
 * profile the check falls to the one thing every mail must have, a subject.
 *
 * @param email - an email `emailTo` returned
 * @param template - the outbox template name the flow sends, e.g. `account.reset-request`
 */
export const expectMailTemplate = (email: MailedEmail, template: string): void => {
    if (email.template === undefined) expect(email.subject, 'a subject').to.not.equal('');
    else expect(email.template).to.equal(template);
};

/** The prefix the demo outbox spells a mailed confirmation link with, in its `lines` array. */
const LINK_URL_PREFIX = 'linkUrl: ';

/**
 * The link a demo-outbox email actually carries, exactly as mailed — pulled out of its `lines`
 * array rather than reconstructed from a bare token, so a spec visiting it proves the real,
 * mailed link works (locale, path and `#token=` all included) rather than a URL the test
 * assembled itself. `NODE_FRONTEND_URL` is `cypress.config.ts`'s own `baseUrl` for every e2e run
 * (`scripts/demo/run-backend.ts`), so the result is always same-origin and a plain `cy.visit()`
 * is enough — no `cy.origin()` needed.
 *
 * @param email - an email `emailTo` returned
 */
export const mailedLinkUrl = (email: MailedEmail): string => {
    const linkLine = email.lines?.find((line) => line.startsWith(LINK_URL_PREFIX));
    /**
     * Asserted rather than asserted-away: without the line there is no link to visit, and a
     * silent `undefined` here would fail later as an unrelated 404.
     */
    expect(linkLine, 'a `linkUrl:` line in the mailed variables').to.be.a('string');
    return String(linkLine).slice(LINK_URL_PREFIX.length);
};

/**
 * The link the export mail carries. The link has no `?token=`, which is what a live inbox's
 * `linkUrl:` line is read from, so there the body's links are searched; the demo outbox records
 * the link as its `linkUrl:` line.
 *
 * @param mail - the export mail `emailTo` returned
 * @returns the URL of the download page
 * @throws when the mail carries no link, on the demo outbox and on a live one alike
 */
export const exportLinkOf = (mail: MailedEmail): string =>
    mail.links?.find((href) => href.includes('/account-export')) ?? mailedLinkUrl(mail);

Cypress.Commands.add('enrollEmailTwoFactor', (email: string) => {
    cy.visit('/en/profile');
    cy.get('[data-test=two-factor-add-email]').click();
    cy.get('[data-test=two-factor-enroll]').should('be.visible');
    cy.typeMailedTwoFactorCode(email, '[data-test=two-factor-enroll-code]');
    cy.get('[data-test=two-factor-enroll-confirm]').click();
    // First factor: the backup codes screen blocks until it is acknowledged.
    cy.get('[data-test=two-factor-backup-codes]').should('be.visible');
    cy.get('[data-test=backup-codes-confirm-saved]').click();
    cy.get('[data-test=backup-codes-continue]').click();
    cy.get('[data-test=two-factor-backup-codes]').should('not.exist');
});

/**
 * Fills and submits the login form already on screen — the half `loginAs` and `switchUser` share.
 * A staff account asks a code next: the challenge page is answered with the one its app would show.
 *
 * @param credentials - the seeded account's email and password, and its authenticator secret if it has one
 */
const submitLoginForm = (credentials: { email: string; password: string; totpSecret?: string }) => {
    cy.get('[type=email]').clear();
    cy.get('[type=email]').type(credentials.email);
    cy.get('[type=password]').clear();
    cy.get('[type=password]').type(credentials.password);
    cy.get('form').submit();
    if (credentials.totpSecret) answerChallengePage(credentials.totpSecret);
    cy.url().should('not.include', '/login');
};

Cypress.Commands.add('loginAs', (role: E2ERole = 'user') => {
    cy.visit('/en/login');
    submitLoginForm(seedAccount(role));
});

Cypress.Commands.add('loginAsFast', (role: E2ERole = 'user') => {
    const { email, password, totpSecret } = seedAccount(role);
    cy.env(['apiUrl']).then(({ apiUrl }) => {
        cy.request('POST', `${String(apiUrl)}/account/login`, { email, password }).then((login) => {
            const outcome = login.body as { mfaRequired?: boolean; challenge?: string };
            if (!totpSecret || outcome.mfaRequired !== true) return;

            // A staff account answers a challenge: finish it, so the session cookie is set.
            cy.task<string>('loginTotpCode', { secret: totpSecret, apiUrl: String(apiUrl) }).then(
                (code) => {
                    cy.request('POST', `${String(apiUrl)}/account/login/2fa`, {
                        challenge: outcome.challenge,
                        code
                    });
                }
            );
        });
    });
    cy.setCookie('isAuth', 'true');
});

Cypress.Commands.add('switchUser', (role: E2ERole = 'user') => {
    cy.logout();
    cy.get('[data-test=nav-login-link]').click();
    cy.url().should('include', '/login');
    submitLoginForm(seedAccount(role));
});

/**
 * Accessibility (L9).
 *
 * `cy.checkPageA11y()` injects axe into the page as it currently stands and runs it ONCE.
 *
 * WHAT IT FAILS ON, and why the line is drawn there: `serious` and `critical` only. axe's `minor`
 * and `moderate` findings are largely advisory — a contrast ratio a designer chose, a landmark
 * preference, a heading-order nicety — and gating a merge on them means the gate gets disabled in
 * the first week. `serious`/`critical` are the ones that make a page unusable with a screen reader
 * or a keyboard: an unlabelled control, an image with no alternative text, a form field with no
 * accessible name.
 *
 * Everything else is still RUN and still LOGGED, so the information is on the record and the
 * threshold can be tightened later without rediscovering it. That is why this does not simply
 * pass `includedImpacts` and let cypress-axe assert: that filter drops the lighter findings before
 * the callback ever sees them. One pass, everything reported, the gate applied here.
 *
 * Close to free: the nine existing specs already navigate every route, so an a11y assertion
 * dropped into them costs one axe pass per page rather than a new suite.
 */
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);

/**
 * The rule set, pinned by tag rather than left to axe's default.
 *
 * axe's default runs "everything except experimental", and what "everything" means moves with
 * every axe-core release — so an `npm update` could add a rule and fail a page that had not
 * changed, or drop one and pass a page that had regressed. Naming the tags makes the contract
 * explicit: WCAG 2.0/2.1/2.2 at A and AA, plus axe's own best practices (the landmark and
 * heading-order rules, most of which land as `moderate` and so inform rather than gate).
 */
const AXE_RULE_TAGS = [
    'wcag2a',
    'wcag2aa',
    'wcag21a',
    'wcag21aa',
    'wcag22aa',
    'best-practice'
] as const;

/**
 * The one rule that is reported for manual review and never gates.
 * `identical-links-same-purpose` is WCAG 2.4.9 (AAA): two links with the same text must go to
 * the same place. axe can only answer "pass" or "incomplete" for it (it cannot know whether two
 * destinations serve one purpose), so it never appears in `violations`. The law asks AA (2.4.4),
 * which a link whose text names its record meets; that two notices read differently is proven by
 * `src/modules/<name>/tests/notifications-bell.spec.ts`, not here.
 */
const REVIEW_RULE = 'identical-links-same-purpose';

/**
 * The axe instance `cy.injectAxe()` put on the page.
 *
 * @param win - The app's window.
 */
// The cast names the global that injectAxe created; cypress-axe does not declare it on `Window`.
const pageAxe = (win: Window): typeof axe => (win as Window & { axe: typeof axe }).axe;

/**
 * Runs {@link REVIEW_RULE} alone and keeps what axe could not decide ("incomplete").
 *
 * @param win - The app's window.
 * @returns The nodes to look at by hand, in the shape the report stores.
 */
const nodesNeedingReview = (win: Window) =>
    /**
     * axe.run(context, options): `runOnly` with `type: 'rule'` runs just the named rule.
     * https://github.com/dequelabs/axe-core/blob/master/doc/API.md#options-parameter
     */
    pageAxe(win)
        .run(win.document, {
            runOnly: { type: 'rule', values: [REVIEW_RULE] },
            resultTypes: ['incomplete']
        })
        .then(({ incomplete }) =>
            incomplete.map(({ id, impact, help, helpUrl, tags, nodes }) => ({
                id,
                impact: impact ?? undefined,
                help,
                helpUrl,
                tags,
                nodes: nodes.map(({ target, html }) => ({ target: target.map(String), html }))
            }))
        );

/** Where every finding lands, blocking or not — see `a11y-task.ts`. */
const A11Y_REPORT_TASK = 'recordA11yViolations';

/**
 * Blocks until no CSS transition is still running.
 *
 * `color-contrast` is measured from computed colour, so it is only meaningful once colours have
 * stopped moving. Vuetify renders hints and validation messages inside `.v-messages` at
 * `--v-medium-emphasis-opacity` (0.6) and FADES THEM IN — and 0.6 against the surface is already a
 * borderline ratio, so axe sampling part-way through that fade reports a violation on markup that
 * is compliant once settled. It failed intermittently on `product create`, where
 * `FormImageUpload`'s `persistent-hint` means the element is always there; four other pages use the
 * same component.
 *
 * `should` retries, so this is a wait on a CONDITION rather than a guessed duration — the pages
 * with no transitions at all pass it on the first tick.
 *
 * Filtered to `CSSTransition` deliberately: an indefinite keyframe animation (a progress bar, a
 * spinner) never reaches a finished state, so waiting on every `getAnimations()` entry would hang
 * on any page still showing a loader.
 */
export const waitForTransitions = () => {
    cy.window().should((win) => {
        const running = win.document
            .getAnimations()
            .filter(
                (animation) =>
                    animation instanceof win.CSSTransition && animation.playState === 'running'
            );

        expect(
            running,
            'CSS transitions still running when axe was about to measure'
        ).to.have.length(0);
    });
};

Cypress.Commands.add('checkPageA11y', (context?: string) => {
    const label = context ? `[a11y ${context}]` : '[a11y]';

    waitForTransitions();
    cy.injectAxe();
    cy.checkA11y(
        undefined,
        { runOnly: { type: 'tag', values: [...AXE_RULE_TAGS] } },
        (violations) => {
            for (const { id, impact, nodes, help } of violations)
                cy.log(`${label} ${impact}: ${id} — ${help} (${nodes.length} node(s))`);

            /*
             * Everything to disk, the advisory findings included: the Cypress log above is gone
             * the moment the run ends, and the JSON is what CI uploads. Recorded BEFORE the gate
             * below throws, so a failing page's full picture is in the report too.
             */
            cy.window({ log: false })
                .then((win) => nodesNeedingReview(win))
                .then((needsReview) => {
                    cy.url({ log: false }).then((url) => {
                        cy.task(
                            A11Y_REPORT_TASK,
                            {
                                spec: Cypress.spec.relative,
                                context: context ?? url,
                                url,
                                needsReview,
                                violations: violations.map(
                                    ({ id, impact, help, helpUrl, tags, nodes }) => ({
                                        id,
                                        impact,
                                        help,
                                        helpUrl,
                                        tags,
                                        nodes: nodes.map(({ target, html }) => ({
                                            target: target.map(String),
                                            html
                                        }))
                                    })
                                )
                            },
                            { log: false }
                        );
                    });
                });

            const blocking = violations.filter(({ impact }) => BLOCKING_IMPACTS.has(impact ?? ''));
            if (blocking.length > 0)
                throw new Error(
                    `${label} ${blocking.length} serious/critical accessibility violation(s):\n` +
                        blocking
                            .map(
                                ({ id, help, nodes }) =>
                                    `  ${id} — ${help}\n    ${nodes
                                        .map(({ target }) => target.join(' '))
                                        .join('\n    ')}`
                            )
                            .join('\n')
                );
        },
        /**
         * Suppress cypress-axe's own assertion: the callback above is the gate, because it is the
         * only place that can log the advisory findings before deciding.
         */
        true
    );
});

/**
 * Visual regression (L9).
 *
 * `cy.compareSnapshot('name')` screenshots the page and compares it, pixel by pixel, against a
 * committed baseline in the `__snapshots__` folder beside the spec.
 *
 * ── What this catches that nothing else does ─────────────────────────────────────────────────
 * A CSS change that shifts a layout. Two elements overlapping. A web font failing to load. A
 * dark-mode colour becoming unreadable. In every one of those the DOM is correct, the text is
 * present, and every other assertion in this suite passes — only the *appearance* is wrong, and
 * nothing else here looks at appearance.
 *
 * ── Why it is capped at a handful of screens ─────────────────────────────────────────────────
 * Visual tests are the classic flake source, and the failure mode is social rather than
 * technical: screenshots differ for reasons that are not bugs, people stop reading the diffs,
 * baselines get re-approved unlooked-at, and the suite becomes paperwork. Four screens that are
 * genuinely reviewed beat forty that are rubber-stamped.
 *
 * ── The four things that make a screenshot deterministic ─────────────────────────────────────
 * Each of these is a source of pixel noise that has nothing to do with the code:
 *
 *   1. **Fixed viewport** — pinned in `cypress.config.ts`, since image size is part of the diff.
 *   2. **Animations disabled** — a transition caught mid-frame differs every run.
 *   3. **Frozen clock** — anything rendering a date or a relative time changes by the minute.
 *   4. **The demo profile** — the same seeded dataset on every run.
 *
 * The first is config; this command does the other three.
 */
Cypress.Commands.add('freezeAnimations', () => {
    cy.document().then((document_) => {
        const style = document_.createElement('style');
        style.dataset.testid = 'animation-freeze';
        style.textContent = `
            *, *::before, *::after {
                transition: none !important;
                animation: none !important;
            }
        `;
        document_.head.append(style);
    });
});

Cypress.Commands.add('freezeForVisual', (isoTime = '2026-01-01T12:00:00.000Z') => {
    // A frozen clock, so any rendered date is the same on every run and on every machine.
    cy.clock(new Date(isoTime).getTime(), ['Date']);

    /**
     * Kill animation and transition timing. Without this a screenshot can land mid-transition,
     * and the same page differs from itself between runs.
     */
    cy.freezeAnimations();

    cy.document().then((document_) => {
        const style = document_.createElement('style');
        style.dataset.testid = 'visual-freeze';
        style.textContent = `
            /* The caret blinks on its own clock, so it is a screenshot concern rather than a
               timing one — freezeAnimations above does not touch it. */
            *, *::before, *::after {
                caret-color: transparent !important;
            }
            /*
             * The corner activity indicator (LayoutDefault.vue) is chrome, not the page. The
             * sweep waits for it, but some screens never clear it — so without this a baseline
             * would record whether a request happened to be in flight, which is a property of
             * the network rather than of the screen.
             */
            [data-test='activity-indicator'] { display: none !important; }
        `;
        document_.head.append(style);
    });
});

/*
 * ── Network settling ─────────────────────────────────────────────────────────────────────────
 * Counted INSIDE the page, on its own `XMLHttpRequest`, rather than from a `cy.intercept`. The
 * intercept's "after:response" never fires for a request the page aborts (a stale search a newer
 * one cancels, an `AbortSignal`), so its counter stuck above zero and settling timed out.
 * `loadend` fires on success, failure AND abort, so the page's own count always comes back down.
 * https://developer.mozilla.org/docs/Web/API/XMLHttpRequest/loadend_event
 *
 * Server-sent-event streams are `EventSource`, not XHR, so the notifications inbox's stream
 * (open for every signed-in session, never finishing) is not counted.
 */

/** The page's running count of XHRs sent and not yet ended; absent until `trackNetwork`. */
type CountingWindow = Cypress.AUTWindow & { __e2eInFlight?: number };

/** Whether the current test asked for counting: set by `trackNetwork`, cleared before each test. */
let tracking = false;

beforeEach(() => {
    tracking = false;
});

Cypress.on('window:before:load', (contentWindow) => {
    const page = contentWindow as CountingWindow;
    const { prototype } = page.XMLHttpRequest;
    const originalSend = prototype.send;
    // A fresh window starts at zero: whatever was in flight in the old one is gone with it.
    page.__e2eInFlight = 0;
    prototype.send = function patchedSend(
        this: XMLHttpRequest,
        body?: Document | XMLHttpRequestBodyInit | null
    ) {
        originalSend.call(this, body);
        // After `send`, so a call that throws synchronously is never counted.
        if (!tracking) return;
        page.__e2eInFlight = (page.__e2eInFlight ?? 0) + 1;
        this.addEventListener(
            'loadend',
            () => {
                page.__e2eInFlight = (page.__e2eInFlight ?? 1) - 1;
            },
            { once: true }
        );
    };
});

/** How long one settle poll waits, how many polls it may take, and how many quiet polls count. */
const SETTLE_POLL_MS = 100;

/** Most polls one settle may take before it gives up. */
const SETTLE_MAX_POLLS = 100;

/** Consecutive quiet polls that count as settled. */
const SETTLE_QUIET_POLLS = 2;

Cypress.Commands.add('trackNetwork', () => {
    tracking = true;
});

/**
 * Polls until the page has no counted request in flight for `SETTLE_QUIET_POLLS` polls in a row,
 * or throws after `SETTLE_MAX_POLLS` polls.
 */
const settle = (pollsLeft: number, quietPolls: number): void => {
    if (quietPolls >= SETTLE_QUIET_POLLS) return;
    // eslint-disable-next-line cypress/no-unnecessary-waiting -- the pause is what makes the loop a poll rather than a spin; the condition is re-checked each time
    cy.wait(SETTLE_POLL_MS);
    cy.window({ log: false }).then((page) => {
        const inFlight = (page as CountingWindow).__e2eInFlight ?? 0;
        if (inFlight === 0) {
            settle(pollsLeft - 1, quietPolls + 1);
            return;
        }
        if (pollsLeft <= 1)
            throw new Error(
                `settleNetwork: ${inFlight} request(s) still in flight after ${SETTLE_MAX_POLLS * SETTLE_POLL_MS}ms`
            );
        settle(pollsLeft - 1, 0);
    });
};

Cypress.Commands.add('settleNetwork', () => {
    settle(SETTLE_MAX_POLLS, 0);
});

Cypress.Commands.add('compareSnapshot', (name: string) => {
    /*
     * Cypress writes the PNG where IT decides (`<screenshotsFolder>/<spec relative path>/<name>.png`,
     * with the spec path varying by how the run was started), so the path comes from its own
     * `onAfterScreenshot` callback instead of being rebuilt here.
     * https://docs.cypress.io/api/commands/screenshot#Arguments
     */
    let actualPath = '';
    cy.screenshot(name, {
        overwrite: true,
        capture: 'viewport',
        onAfterScreenshot: (_element, properties) => {
            actualPath = properties.path;
        }
    });

    /**
     * The page's own idea of its size: the guard compares the PNG against it, so a clamped or
     * device-pixel-ratio-2 shot can never be recorded as a baseline.
     */
    cy.window({ log: false }).then((win) => {
        const expected = { width: win.innerWidth, height: win.innerHeight };

        /**
         * Cypress types `cy.env(keys)` as `Chainable<Record<string, any>>` — every key comes back
         * `any` regardless of what the config actually holds — so the callback's own parameter is
         * typed honestly instead of carrying that `any` into the task payload below.
         */
        cy.env(['visualDiffDirectory', 'updateSnapshots']).then(
            ({ visualDiffDirectory, updateSnapshots }: Record<string, string | boolean>) => {
                /*
                 * The baseline directory is derived from the SPEC, not configured centrally: a spec at
                 * `src/modules/products/tests/e2e/*.visual.cy.ts` keeps its baselines in a
                 * `__snapshots__` folder beside it. That is what makes `rm -rf src/modules/products`
                 * take its baselines with it — a central folder would be left holding PNGs of a screen
                 * that no longer exists, and nothing would ever notice.
                 *
                 * Diffs go the other way, to one central `reports/` folder: they are throwaway output
                 * of a failed run, they are gitignored, and CI uploads them from one place.
                 */
                cy.task('compareVisualSnapshot', {
                    name,
                    actualPath,
                    specRelative: Cypress.spec.relative,
                    expected,
                    diffDirectory: visualDiffDirectory,
                    update: updateSnapshots === true
                }).then((result) => {
                    const { passed, message } = result as { passed: boolean; message: string };
                    cy.log(`[visual] ${message}`);
                    if (!passed) throw new Error(`[visual] ${message}`);
                });
            }
        );
    });
});
