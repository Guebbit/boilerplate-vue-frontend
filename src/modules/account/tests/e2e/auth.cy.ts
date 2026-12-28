/**
 * @module
 * End-to-end authentication flows: login, signup, the route guards that gate `/profile`,
 * `/admin` and `/users`, logout and the fresh page every end of a session loads, and a live-only
 * session-refresh case that crosses the app/API origin boundary.
 */
import {
    loginDevice,
    otherTab,
    requestAsDevice,
    skipUnlessSessionMode
} from '../../../../../tests/support/e2e/harness';
import { answerChallengePage } from '../../../../../tests/support/e2e/login-challenge';
import { rejectEnvelope } from '../../../../../tests/support/e2e/envelope';

/**
 * Signs the administrator in through the login form already on screen, and answers the
 * authenticator code the sign-in asks next (the administrator is staff).
 *
 * The account is read when the command runs, after this test's reset: a live run has no
 * description before its first reset, so a test body cannot read it synchronously.
 *
 * @param remember - tick "remember me" before submitting
 */
const signInAsAdmin = (remember = false) =>
    cy.accountOf('admin').then(({ email, password, totpSecret }) => {
        cy.get('[type=email]').should('not.be.disabled').clear();
        cy.get('[type=email]').type(email);
        cy.get('[type=password]').should('not.be.disabled').clear();
        cy.get('[type=password]').type(password);
        if (remember) cy.get('[type=checkbox]').check({ force: true });
        cy.get('form').submit();
        answerChallengePage(String(totpSecret));
    });

/** The window of a sign-out the server did not confirm, and the loader before it. */
const WINDOW_WORDS = '[data-test=app-dialog-message]';

const LOADER = '.v-overlay--active .v-progress-circular';

const STILL_SIGNED_IN = 'You may still be signed in on this device.';

/** Long enough to look at the screen while the sign-out has not answered. */
const SLOW_ANSWER_MS = 3000;

/** The user, on a page that is theirs alone. */
const signedInOnProfile = () => {
    cy.loginAs('user');
    cy.visit('/en/profile');
    cy.get('#profile-page').should('exist');
};

/** "Sign out" in the account menu. */
const pressSignOut = () => {
    cy.get('[data-test=user-menu]').click();
    cy.get('[data-test=logout]').click();
};

/** Focus is in the dialog on screen, and that dialog is the window. */
const expectFocusInTheWindow = () =>
    cy.focused().closest('.v-overlay--active').find(WINDOW_WORDS).should('exist');

describe('Authentication', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    describe('Login', { tags: '@smoke' }, () => {
        beforeEach(() => {
            cy.visit('/en/login');
        });

        it('renders the login form', () => {
            cy.get('#login-page').should('exist');
            cy.get('[type=email]').should('be.visible');
            cy.get('[type=password]').should('be.visible');
            cy.get('button[type="submit"]').should('contain.text', 'Login');
        });

        it('shows a validation error for an invalid email', () => {
            cy.get('[type=email]').should('not.be.disabled').type('not-an-email');
            cy.get('[type=password]').should('not.be.disabled').type('somepassword');
            cy.get('form').submit();
            cy.get('.v-messages__message').should('exist');
        });

        it('shows a validation error when the form is empty', () => {
            cy.get('[type=email]').should('not.be.disabled').clear();
            cy.get('[type=password]').should('not.be.disabled').clear();
            cy.get('form').submit();
            cy.get('.v-messages__message').should('exist');
            // The keyboard is put on the first refused field, not left where it was.
            cy.focused().should('have.attr', 'type', 'email');
        });

        it('logs in successfully and redirects to home', () => {
            signInAsAdmin();

            cy.url().should('not.include', '/login');
            cy.get('#home-page').should('exist');
        });

        it('leaves a visitor who went elsewhere where they are when the answer comes', () => {
            cy.intercept('POST', '**/account/login', (request) => {
                request.on('response', (response) => {
                    response.setDelay(SLOW_ANSWER_MS);
                });
            }).as('login');

            cy.accountOf('user').then(({ email, password }) => {
                cy.get('[type=email]').should('not.be.disabled').type(email);
                cy.get('[type=password]').should('not.be.disabled').type(password);
                cy.get('form').submit();
            });
            cy.get('footer a[href="/en/privacy"]').click();
            cy.get('#static-page-privacy').should('exist');

            cy.wait('@login');
            // Signed in all the same: the header says so.
            cy.get('[data-test=user-menu]').should('exist');
            cy.location('pathname').should('equal', '/en/privacy');
        });

        it('answers a wrong password with the reason, and asks for no refresh', () => {
            cy.intercept('POST', '**/account/refresh').as('refresh');

            cy.accountOf('user').then(({ email, password }) => {
                cy.get('[type=email]').should('not.be.disabled').type(email);
                cy.get('[type=password]').should('not.be.disabled').type(`${password}-wrong`);
                cy.get('form').submit();

                cy.get('[data-test=login-error]').should('be.visible');
                cy.location('pathname').should('equal', '/en/login');
                // The error shows only once the refusal is final, so a refresh would be here by now.
                cy.get('@refresh.all').should('have.length', 0);

                cy.get('[type=password]').should('not.be.disabled').clear();
                cy.get('[type=password]').type(password);
                cy.get('form').submit();
                cy.get('#home-page').should('exist');
            });
        });

        /*
         * The session cookie's expiry is the one observable effect of "remember me": unchecked,
         * it is a browser-session cookie (no `expiry` at all); checked, it lasts 30 days. It is
         * `__Host-session` in both session modes — the refresh token in one, the session id in
         * the other — rather than the readable `__Host-isAuth` twin: Cypress reads httpOnly cookies, a
         * page script could not.
         */
        it('keeps the session only until the browser closes unless asked to remember', () => {
            signInAsAdmin();
            cy.get('#home-page').should('exist');

            cy.getCookie('__Host-session').should('exist').and('not.have.property', 'expiry');
        });

        it('remember me keeps the session for 30 days', () => {
            signInAsAdmin(true);
            cy.get('#home-page').should('exist');

            // The `long` tier (30 days, ASVS 4.0.3 V3.3.2), give or take an hour of test latency.
            const thirtyDays = 30 * 24 * 60 * 60;
            cy.getCookie('__Host-session')
                .should('exist')
                .its('expiry')
                .should(
                    'be.within',
                    Date.now() / 1000 + thirtyDays - 3600,
                    Date.now() / 1000 + thirtyDays + 3600
                );
        });
    });

    describe('Signup', () => {
        beforeEach(() => {
            cy.visit('/en/signup');
        });

        it('renders the signup form', () => {
            cy.get('#signup-page').should('exist');
            cy.get('[type=email]').should('be.visible');
        });

        it('shows an error when passwords do not match', () => {
            cy.get('[type=email]').should('not.be.disabled').type('newuser@example.com');
            cy.get('[type=password]').eq(0).should('not.be.disabled').type('NewUser_Pass1!');
            cy.get('[type=password]').eq(1).should('not.be.disabled').type('DifferentPass_456!');
            cy.get('[type=checkbox]').check();
            cy.get('#signup-page button[type="submit"]').click();
            cy.get('.v-messages__message').should('exist');
        });

        it('signs up successfully and lands signed in, unverified', () => {
            cy.get('[type=email]').should('not.be.disabled').type('newuser@example.com');
            cy.get('[type=password]').eq(0).should('not.be.disabled').type('NewUser_Pass1!');
            cy.get('[type=password]').eq(1).should('not.be.disabled').type('NewUser_Pass1!');
            cy.get('[type=checkbox]').check();
            cy.get('#signup-page button[type="submit"]').click();

            /**
             * `unverified` is a role, not a waiting room: the session starts here and the banner
             * is what asks for the address, rather than a login form standing in the way.
             */
            cy.url().should('not.include', '/signup');
            cy.url().should('not.include', '/login');
            cy.get('#home-page').should('exist');
            cy.get('[data-test=verify-banner]').should('exist');
        });
    });

    describe('Route guards', () => {
        it('redirects an unauthenticated user from /profile to login', () => {
            cy.clearCookies();
            cy.visit('/en/profile');
            cy.url().should('include', '/login');
        });

        it('returns to a guarded deep link, its query included, after signing in', () => {
            cy.clearCookies();
            cy.visit('/en/notes?page=2');
            cy.url().should('include', '/login');

            signInAsAdmin();

            cy.location('pathname').should('eq', '/en/notes');
            cy.location('search').should('eq', '?page=2');
        });

        it('keeps the name only of a whole key in the link, at the login, after it and on Back', () => {
            const name = 'sk_a1b2c3d4';
            cy.clearCookies();
            cy.visit('/en');
            cy.get('#home-page').should('exist');
            // `actor` is a box whose page cuts nothing itself.
            cy.visit(`/en/audit?audit-actor=${name}_${'x'.repeat(43)}`);

            cy.location('pathname').should('eq', '/en/login');
            cy.location('search').should('eq', `?continue=/en/audit?audit-actor=${name}`);

            signInAsAdmin();

            cy.location('pathname').should('eq', '/en/audit');
            cy.location('search').should('eq', `?audit-actor=${name}`);
            cy.go('back');
            cy.location('pathname').should('not.eq', '/en/audit');
            cy.location('href').should('not.include', `${name}_`);
        });

        it('redirects an authenticated user away from the login page', () => {
            cy.loginAs('user');
            cy.visit('/en/login');
            cy.url().should('not.include', '/login');
        });

        it('redirects an unauthenticated user from admin-only /users to login', () => {
            cy.clearCookies();
            cy.visit('/en/users');
            cy.url().should('include', '/login');
        });

        it('redirects an authenticated non-admin user away from /admin', () => {
            cy.loginAs('user');
            cy.visit('/en/admin');
            cy.url().should('not.include', '/admin');
            cy.get('#home-page').should('exist');
        });

        it('redirects an authenticated non-admin user away from /users', () => {
            cy.loginAs('user');
            cy.visit('/en/users');
            cy.url().should('not.include', '/users');
            cy.get('#home-page').should('exist');
        });

        it('keeps authentication after page reload (F5)', () => {
            cy.loginAs('user');
            cy.visit('/en/profile');
            cy.url().should('not.include', '/login');
            cy.reload();
            cy.url().should('not.include', '/login');
        });
    });

    describe('Logout', { tags: '@smoke' }, () => {
        it('logs out and redirects to home', () => {
            cy.loginAs('user');
            cy.visit('/en/logout');
            cy.url().should('not.include', '/logout');
            cy.get('#home-page').should('exist');
        });

        /**
         * `cy.switchUser` — logout then login as someone else, in the SAME tab. The sign-out loads
         * a fresh page, so a marker planted before the switch is gone after it: nothing the first
         * account had in memory is left.
         *
         * Admin-only UI is the identity check: `admin-menu` exists for `admin` and not for
         * `user`, so seeing it disappear is seeing the SECOND account's own session take over,
         * not just "some session, still logged in".
         */
        it('switches from an admin to a different account, on a fresh page', () => {
            cy.loginAs('admin');
            cy.get('[data-test=admin-menu]').should('exist');

            cy.window().then((win) => Object.assign(win, { sameDocument: true }));

            cy.switchUser('user');

            cy.window().should('not.have.property', 'sameDocument');
            cy.get('[data-test=admin-menu]').should('not.exist');
            cy.get('[data-test=user-menu]').should('exist');
        });

        it('loads one page for a sign-out, and none for a guest who moves between pages', () => {
            cy.loginAs('user');
            const loads: string[] = [];
            // Queued, so the sign-in's own page is not counted: `cy.on` itself takes effect at once.
            cy.then(() => {
                cy.on('window:before:load', () => loads.push('load'));
            });

            cy.logout();
            cy.get('[data-test=nav-login-link]').click();
            cy.get('#login-page').should('exist');
            cy.navigateTo('/en');
            cy.get('#home-page').should('exist');

            cy.wrap(loads).should('have.length', 1);
            // A call the page load cuts short must not be told as a failure: errors are carried over.
            cy.get('body').should('not.contain.text', 'Could not reach the server');
        });

        it('loads afresh when the server refuses the session, says why and keeps the way back', () => {
            cy.loginAs('user');
            loginDevice('user').then((device) => {
                requestAsDevice(device, 'DELETE', '/account/sessions')
                    .its('status')
                    .should('equal', 204);
            });

            cy.throughFreshPage(() => {
                cy.navigateViaMenu('account', '/en/profile');
            });

            cy.url().should('include', '/en/login?continue=/en/profile');
            cy.contains('.toast-stack [role=status]', 'Your session has expired').should(
                'be.visible'
            );
        });

        it('says nothing was done when the session ended before the press', () => {
            signedInOnProfile();
            cy.env(['apiUrl']).then(({ apiUrl }) => {
                const refused = rejectEnvelope(401, 'UNAUTHORIZED', 'Unauthorized');
                cy.intercept('DELETE', `${apiUrl}/account`, refused);
                cy.intercept('POST', `${apiUrl}/account/refresh`, refused);
            });

            cy.get('[data-test=profile-delete-account] button').click();
            cy.throughFreshPage(() => {
                cy.get('[data-test=app-dialog-confirm]').click();
            });

            cy.url().should('include', '/en/login');
            cy.contains('.toast-stack [role=status]', 'Your session has expired').should(
                'be.visible'
            );
            cy.get('body').should('not.contain.text', 'will be erased');
        });

        // Not `cy.logout` in the next two: it waits for a new page, and here there is none.
        it('stays in the same page when the site does not answer', () => {
            cy.loginAs('user');
            cy.intercept('HEAD', '/', { forceNetworkError: true }).as('siteCheck');
            cy.window().then((win) => Object.assign(win, { sameDocument: true }));

            cy.get('[data-test=user-menu]').click();
            cy.get('[data-test=logout]').click();

            cy.wait('@siteCheck');
            cy.get('#home-page').should('exist');
            cy.get('[data-test=nav-login-link]').should('exist');
            cy.window().should('have.property', 'sameDocument', true);
        });

        it('takes the page away and says so when the server does not answer the sign-out', () => {
            signedInOnProfile();
            cy.intercept('POST', '**/account/logout', { forceNetworkError: true }).as('logout');
            cy.window().then((win) => Object.assign(win, { sameDocument: true }));

            pressSignOut();

            cy.wait('@logout');
            cy.get('#profile-page').should('not.exist');
            cy.get(WINDOW_WORDS).should('be.visible').and('contain.text', STILL_SIGNED_IN);
            expectFocusInTheWindow();
            cy.realPress('Tab');
            expectFocusInTheWindow();
            cy.location('pathname').should('equal', '/en/profile');

            cy.get('[data-test=app-dialog-cancel]').click();

            cy.location('pathname').should('equal', '/en');
            cy.get('#home-page').should('exist');
            cy.get('[data-test=nav-login-link]').should('exist');
            cy.window().should('have.property', 'sameDocument', true);
        });

        it('goes to the home page on Back while the window is open, never to the page before', () => {
            cy.loginAs('user');
            // By the menus: a `cy.visit` would load a document of its own, and Back would leave this one.
            cy.navigateViaMenu('account', '/en/profile');
            cy.get('#profile-page').should('exist');
            cy.navigateTo('/en');
            cy.get('#home-page').should('exist');
            cy.intercept('POST', '**/account/logout', { forceNetworkError: true });
            cy.window().then((win) => Object.assign(win, { sameDocument: true }));

            pressSignOut();
            cy.get(WINDOW_WORDS).should('be.visible');
            cy.go('back');

            cy.get(WINDOW_WORDS).should('not.exist');
            cy.location('pathname').should('equal', '/en');
            cy.get('#home-page').should('exist');
            cy.get('[data-test=nav-login-link]').should('exist');
            cy.window().should('have.property', 'sameDocument', true);
        });

        it('takes the page away at the press, before the server answers', () => {
            signedInOnProfile();
            cy.intercept('POST', '**/account/logout', {
                delay: SLOW_ANSWER_MS,
                statusCode: 500,
                body: {}
            });

            pressSignOut();

            cy.get('#profile-page').should('not.exist');
            cy.get(LOADER).should('be.visible');
            cy.get(WINDOW_WORDS).should('not.exist');
            cy.get(WINDOW_WORDS).should('be.visible');
            cy.get(LOADER).should('not.exist');
        });

        it('asks once, however often sign out is pressed on a slow server', () => {
            signedInOnProfile();
            cy.intercept('POST', '**/account/logout', {
                delay: SLOW_ANSWER_MS,
                statusCode: 500,
                body: {}
            }).as('logout');

            pressSignOut();
            cy.get(LOADER).should('be.visible');
            // Behind the loader now, as a keyboard could still reach it.
            cy.get('[data-test=user-menu]').click({ force: true });
            cy.get('[data-test=logout]').click({ force: true });

            cy.wait(['@logout', '@logout']);
            cy.get('[data-test=app-dialog-cancel]').click();
            cy.get('#home-page').should('exist');
            cy.get(WINDOW_WORDS).should('not.exist');
        });

        it('finishes the sign-out on Try again', () => {
            signedInOnProfile();
            // A status, not a cut connection: the browser repeats a cut one, and uses the two up.
            cy.intercept(
                { method: 'POST', url: '**/account/logout', times: 2 },
                { statusCode: 503, body: {} }
            ).as('logout');

            pressSignOut();
            cy.get(WINDOW_WORDS).should('be.visible');
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.wait(['@logout', '@logout']);
            cy.get(WINDOW_WORDS).should('be.visible').and('contain.text', STILL_SIGNED_IN);
            expectFocusInTheWindow();

            cy.throughFreshPage(() => {
                cy.get('[data-test=app-dialog-confirm]').click();
            });

            cy.get('#home-page').should('exist');
            cy.get(WINDOW_WORDS).should('not.exist');
            cy.getCookie('__Host-session').should('not.exist');
            cy.visit('/en/profile');
            cy.url().should('include', '/en/login?continue=/en/profile');
        });

        it('shows the window on the home page after a direct visit to /logout', () => {
            cy.loginAs('user');
            cy.intercept('POST', '**/account/logout', { forceNetworkError: true });

            cy.visit('/en/logout');

            cy.location('pathname').should('equal', '/en');
            cy.get(WINDOW_WORDS).should('be.visible').and('contain.text', STILL_SIGNED_IN);
            cy.get('[data-test=app-dialog-cancel]').click();
            cy.get('#home-page').should('exist');
        });

        it('closes the window, asking nothing more, when another tab signs in', () => {
            signedInOnProfile();
            let tries = 0;
            cy.intercept('POST', '**/account/logout', (request) => {
                tries += 1;
                request.reply({ statusCode: 503, body: {} });
            });

            pressSignOut();
            cy.get(WINDOW_WORDS).should('be.visible');

            cy.throughFreshPage(() => {
                otherTab.signIn('secondUser');
            });

            cy.get(WINDOW_WORDS).should('not.exist');
            cy.get('#home-page').should('exist');
            cy.get('[data-test=user-menu]').should('exist');
            cy.then(() => expect(tries).to.equal(1));
        });

        it('keeps a second factor step when another tab signs out meanwhile', () => {
            cy.visit('/en/login');
            cy.accountOf('admin').then(({ email, password, totpSecret }) => {
                cy.get('[type=email]').type(email);
                cy.get('[type=password]').type(password);
                cy.get('form').submit();
                cy.get('#two-factor-challenge-page').should('exist');
                cy.window().then((win) => Object.assign(win, { sameDocument: true }));

                otherTab.post({ type: 'logout' });
                answerChallengePage(String(totpSecret));

                cy.url().should('not.include', '/login');
                cy.window().should('have.property', 'sameDocument', true);
            });
        });

        it('loads the page it owes only after the next person answered their second factor', () => {
            cy.loginAs('user');
            cy.intercept('POST', '**/account/logout', { forceNetworkError: true }).as('logout');
            cy.window().then((win) => Object.assign(win, { sameDocument: true }));
            cy.get('[data-test=user-menu]').click();
            cy.get('[data-test=logout]').click();
            cy.wait('@logout');
            cy.get('[data-test=app-dialog-cancel]').click();
            cy.get('[data-test=nav-login-link]').click();

            cy.accountOf('admin').then(({ email, password, totpSecret }) => {
                cy.get('[type=email]').type(email);
                cy.get('[type=password]').type(password);
                cy.get('form').submit();
                // The step's challenge lives in this page's memory: no load before it is answered.
                cy.get('#two-factor-challenge-page').should('exist');
                cy.window().should('have.property', 'sameDocument', true);

                cy.throughFreshPage(() => {
                    answerChallengePage(String(totpSecret));
                });
            });

            cy.url().should('not.include', '/login');
            cy.get('[data-test=user-menu]').should('exist');
        });

        it('shows no page of the person who left on Back after a sign-out', () => {
            cy.loginAs('user');
            cy.visit('/en/profile');
            cy.get('#profile-page').should('exist');
            // Signed out from another page: the one on screen at the sign-out leaves the history.
            cy.navigateTo('/en');
            cy.get('#home-page').should('exist');
            cy.logout();

            // The sign-out's fresh page serves this entry too, or the browser loads one for it:
            // either way no memory of the person who left is there to show.
            cy.go('back');

            cy.url().should('include', '/en/login?continue=/en/profile');
            cy.get('#login-page').should('exist');
            cy.get('#profile-page').should('not.exist');
        });

        it('leaves a half-filled form for Login when another tab signs out, asking nothing', () => {
            cy.loginAs('user');
            cy.visit('/en/profile');
            cy.get('[data-test=profile-username] input').should('not.be.disabled').type('unsaved');
            const prompted: boolean[] = [];
            // Added after the app's own listener, so it sees whether that one asked for a prompt.
            cy.window().then((win) => {
                win.addEventListener('beforeunload', (event) => {
                    prompted.push(event.defaultPrevented);
                });
            });

            cy.throughFreshPage(() => {
                otherTab.post({ type: 'logout' });
            });

            cy.get('#login-page').should('exist');
            cy.get('[data-test=app-dialog-confirm]').should('not.exist');
            cy.wrap(prompted).should('deep.equal', [false]);
        });
    });

    /**
     * Live profile only: this is the composed stack's cookie path, `withCredentials: true`
     * (src/infrastructure/http/index.ts) sending the refresh cookie from the app (E2E_APP_PORT) to the backend (E2E_LIVE_BACKEND_PORT) with the
     * real session store behind it. A forced 401 is used instead of reaching into Pinia to clear the
     * in-memory access token: it drives the exact same interceptor path
     * (onUnauthorized -> POST /account/refresh -> retry) through a real network
     * round-trip, without needing a test-only hook into application state.
     */
    describe('Live session refresh (live profile only)', () => {
        /**
         * A regular `function`: Mocha's `this.skip()` needs the test context. `jwt` mode only —
         * `cookie` mode has no refresh to cross the boundary with.
         */
        it('recovers from a forced 401 by refreshing across the :8085 -> :3000 boundary', function () {
            cy.skipUnlessLive();
            skipUnlessSessionMode(this, 'jwt');
            cy.loginAs('admin');
            cy.visit('/en/users');
            cy.get('[data-test=list-row]', { timeout: 10_000 }).should('have.length.at.least', 1);

            let forced401 = false;
            /**
             * Pinned to the API origin: a bare glob would also match the app's own `/en/users`
             * document route. The list reads `POST /users/search`, so that is the request to fail
             * once.
             */
            cy.env(['apiUrl']).then(({ apiUrl }) => {
                cy.intercept('POST', `${apiUrl}/account/refresh`).as('refresh');
                cy.intercept('POST', `${apiUrl}/users/search`, (request) => {
                    if (forced401) {
                        request.continue();
                        return;
                    }
                    forced401 = true;
                    request.reply(rejectEnvelope(401, 'UNAUTHORIZED', 'Unauthorized'));
                }).as('usersSearch');
            });

            cy.reload();

            /**
             * The forced 401 must fire, then the retry must reach the API and succeed. Without
             * these waits the test would pass on the ordinary boot refresh alone.
             */
            cy.wait('@usersSearch').its('response.statusCode').should('eq', 401);
            cy.wait('@usersSearch').its('response.statusCode').should('eq', 200);
            // Boot refresh + the refresh the 401 triggered.
            cy.get('@refresh.all').should('have.length.at.least', 2);

            /**
             * If the refresh cookie hadn't crossed the origin boundary, the retried request would
             * 401 again and the app would bounce to /login instead of re-rendering the list.
             */
            cy.url().should('not.include', '/login');
            cy.get('[data-test=list-row]', { timeout: 10_000 }).should('have.length.at.least', 1);
        });
    });
});
