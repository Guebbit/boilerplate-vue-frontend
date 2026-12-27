// requires-module: account
/**
 * @module
 * AC17 · Someone copied my session cookie. The refresh cookie rotates on every renewal, so an
 * old copy is a stolen one: replayed after the grace window it is refused and every session of
 * the account is revoked, this tab's included. And logging out kills the session on the server,
 * not only in the tab, so a cookie copied before logout refreshes nothing. The first holds in
 * `jwt` mode only (a `cookie` session id never rotates); the second in both.
 *
 * The thief is `refreshDevice`: a Node request carrying only the copied `__Host-session` value.
 * The grace window (`NODE_TOKEN_ROTATION_GRACE_MS`, 10 s) passes by moving the demo backend's clock, or by
 * really waiting on the live profile — the cross-origin app-to-backend (`E2E_APP_PORT` to `E2E_LIVE_BACKEND_PORT`) cookie is what that
 * profile adds.
 */
import {
    loginDevice,
    refreshDevice,
    skipUnlessSessionMode,
    type Device
} from '../../../support/e2e/harness';
import { letTimePass } from '../../../support/e2e/security-steps';

/** Longer than the backend's 10 s rotation grace window. */
const PAST_GRACE_MS = 11_000;

/**
 * A thief's device: the copied refresh cookie and nothing else.
 *
 * @param cookieValue - the `__Host-session` cookie's value as the browser held it
 * @returns a chain yielding the device to hand to `refreshDevice`
 */
const thiefWith = (cookieValue: string): Cypress.Chainable<Device> =>
    cy.env(['apiUrl', 'sessionMode']).then(({ apiUrl, sessionMode }): Device => ({
        apiUrl: String(apiUrl),
        mode: sessionMode === 'cookie' ? 'cookie' : 'jwt',
        token: '',
        cookie: `__Host-session=${cookieValue}`
    }));

/**
 * The refresh cookie's current value.
 *
 * @returns a chain yielding the value; fails when there is no cookie
 */
const refreshCookieValue = (): Cypress.Chainable<string> =>
    cy
        .getCookie('__Host-session')
        .should('exist')
        .then((cookie) => String(cookie?.value));

/** Signs in with "remember me" ticked, so the refresh cookie outlives the browser session. */
const loginRememberingMe = (): void => {
    cy.accountOf('user').then(({ email, password }) => {
        cy.visit('/en/login');
        cy.get('[type=email]').should('not.be.disabled').clear();
        cy.get('[type=email]').type(email);
        cy.get('[type=password]').clear();
        cy.get('[type=password]').type(password);
        cy.contains('#login-page label', 'Remember me').click();
        cy.get('#login-page [type=checkbox]').should('be.checked');
        cy.get('form').submit();
        cy.get('#home-page').should('exist');
    });
};

describe('AC17 · Someone copied my session cookie', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    /**
     * `jwt` mode only: rotation and reuse detection are the refresh token's machinery. A `cookie`
     * session id never rotates, so there is no "old copy" to replay. A regular `function` so
     * Mocha's `this.skip()` works.
     */
    it('an old cookie replayed after the grace window is refused and revokes every session', function () {
        skipUnlessSessionMode(this, 'jwt');
        cy.step('the customer signs in with remember me and the cookie is copied');
        loginRememberingMe();
        refreshCookieValue().then((copied) => {
            loginDevice('user').then((bystander) => {
                cy.step('a reload renews the session, so the copy is now one rotation behind');
                cy.intercept('POST', '**/account/refresh').as('refresh');
                cy.reload();
                cy.wait('@refresh').its('response.statusCode').should('equal', 200);
                refreshCookieValue().should('not.equal', copied);

                cy.step('the grace window passes, and the thief replays the copy: refused');
                letTimePass(PAST_GRACE_MS);
                thiefWith(copied).then((thief) => {
                    refreshDevice(thief).its('status').should('equal', 401);
                });

                cy.step('the theft revoked every session: the owner’s other device is out too');
                refreshDevice(bystander).its('status').should('equal', 401);

                cy.step('and this tab’s next page load lands on login');
                cy.visit('/en/profile');
                cy.url().should('include', '/login');
                cy.get('#login-page').should('exist');
            });
        });
    });

    it('logging out kills the session on the server, so a copied cookie refreshes nothing', () => {
        cy.step('the customer signs in and the cookie is copied');
        loginRememberingMe();
        refreshCookieValue().then((copied) => {
            // `cookie` mode only: a `jwt` renewal here would rotate the token the copy holds.
            cy.env(['sessionMode']).then(({ sessionMode }) => {
                if (sessionMode !== 'cookie') return;
                cy.step('the copy works while the customer is signed in');
                thiefWith(copied).then((thief) => {
                    refreshDevice(thief).its('status').should('equal', 200);
                });
            });

            cy.step('the customer logs out');
            cy.logout();
            cy.get('[data-test=nav-login-link]').should('exist');

            cy.step('the copy is dead: the server forgot the session, not just the tab');
            thiefWith(copied).then((thief) => {
                refreshDevice(thief).its('status').should('equal', 401);
            });
        });
    });
});
