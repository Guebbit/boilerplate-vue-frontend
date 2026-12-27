// requires-module: account
/**
 * @module
 * AC4 · My laptop was stolen. "Log out everywhere" from one device ends the others: the
 * other device's refresh is refused, and the stolen tab's access token is cut at once (the
 * session epoch), so its next request is 401, its refresh (`jwt` mode) is refused and it lands on login.
 * Revoking the current session logs this tab out cleanly.
 *
 * Two devices, because a second browser is not available: the page is one, and `loginDevice` is
 * the other — a real login that keeps its own refresh cookie.
 */
import { byTemplate } from '../../../support/e2e/commands';
import { rejectEnvelope } from '../../../support/e2e/envelope';
import { loginDevice, refreshDevice, requestAsDevice } from '../../../support/e2e/harness';
import { requestReset } from '../../../support/e2e/security-steps';

/** Past the sensitive window (900 s): the password is asked again. */
const PAST_SENSITIVE_MS = 1_000_000;

describe('AC4 · My laptop was stolen', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('logging out everywhere from this tab ends the other device', () => {
        cy.step('the customer is signed in on this tab and on another device');
        cy.loginAs('user');
        loginDevice('user').then((device) => {
            cy.visit('/en/profile');
            cy.get('[data-test=sessions-list] [data-test=session-item]').should('have.length', 2);
            cy.get('[data-test=session-current]').should('have.length', 1);

            cy.step('the other device can still renew its session');
            refreshDevice(device).its('status').should('equal', 200);

            cy.step('log out everywhere, confirmed');
            cy.get('[data-test=sessions-logout-everywhere]').click();
            cy.throughFreshPage(() => {
                cy.get('[data-test=app-dialog-confirm]').click();
            });
            cy.get('[data-test=nav-login-link]').should('exist');

            cy.step('the other device can no longer renew: its session is gone');
            refreshDevice(device).its('status').should('equal', 401);

            cy.step('and this tab is signed out too: a protected page sends me to login');
            cy.visit('/en/profile');
            cy.url().should('include', '/login');
        });
    });

    it('a sign-out from everywhere that fails takes the page away and says what is left', () => {
        cy.step('the customer asks to sign out everywhere, and the server fails');
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.intercept('DELETE', '**/account/sessions', rejectEnvelope(500, 'INTERNAL_SERVER_ERROR'));
        cy.get('[data-test=sessions-logout-everywhere]').click();
        cy.get('[data-test=app-dialog-confirm]').click();

        cy.step('the page is gone, and the window names the other devices');
        cy.get('#profile-page').should('not.exist');
        cy.get('[data-test=app-dialog-message]')
            .should('be.visible')
            .and('contain.text', 'and on the others');
        cy.get('[data-test=app-dialog-cancel]').click();
        cy.get('#home-page').should('exist');
    });

    it('closing the password question of "Log out everywhere" changes nothing', () => {
        cy.skipUnlessDemo();
        cy.step('the customer comes back to an old sign-in, and is asked for the password');
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.get('[data-test=sessions-list] [data-test=session-item]').should('have.length', 1);
        cy.travel(PAST_SENSITIVE_MS);
        cy.get('[data-test=sessions-logout-everywhere]').click();
        cy.get('[data-test=app-dialog-confirm]').click();
        cy.get('[data-test=reauth-dialog-cancel]').click();

        cy.step('the page is as before: no window, no alert, still signed in');
        cy.get('[data-test=reauth-dialog-cancel]').should('not.exist');
        cy.get('#profile-page').should('exist');
        cy.get('[data-test=sessions-list] [data-test=session-item]').should('have.length', 1);
        cy.get('[data-test=user-menu]').should('exist');
        cy.get('[data-test=app-dialog-message]').should('not.exist');
        cy.get('[data-test=sessions-action-error]').should('not.exist');
        cy.visit('/en/profile');
        cy.get('#profile-page').should('exist');

        cy.step('"Delete account", confirmed, then "not me after all" at the password question');
        cy.get('[data-test=profile-delete-account] button').click();
        cy.get('[data-test=app-dialog-confirm]').click();
        cy.get('[data-test=reauth-dialog-cancel]').click();
        cy.get('[data-test=reauth-dialog-cancel]').should('not.exist');

        cy.step('the button still answers, and the account is still signed in');
        cy.get('[data-test=profile-delete-account] button').click();
        cy.get('[data-test=app-dialog-cancel]').click();
        cy.visit('/en/profile');
        cy.get('#profile-page').should('exist');

        cy.step('no deletion mail went out: a mail sent after it has arrived alone');
        cy.logout();
        cy.accountOf('user').then(({ email }) => {
            requestReset(email);
            cy.emailTo(email, byTemplate('account.reset-request', 'Password reset'));
        });
        cy.sentSubjects().should('not.include', 'Your account is scheduled for deletion');
    });

    it('the stolen device is cut at once and cannot renew its session', () => {
        cy.step('this tab is the stolen laptop, open on the home page');
        cy.loginAs('user');
        cy.visit('/en');
        cy.location('pathname').should('equal', '/en');

        loginDevice('user').then((owner) => {
            cy.step('the owner logs out everywhere from their own device');
            requestAsDevice(owner, 'DELETE', '/account/sessions')
                .its('status')
                .should('equal', 204);

            cy.step('the tab’s session is already dead: its next click is refused');
            cy.intercept('POST', '**/account/refresh').as('refresh');
            cy.throughFreshPage(() => {
                cy.navigateViaMenu('account', '/en/profile');
            });
            // Only `jwt` mode tries to renew first; a `cookie` session has nothing to renew.
            cy.env(['sessionMode']).then(({ sessionMode }) => {
                if (sessionMode === 'jwt')
                    cy.wait('@refresh').its('response.statusCode').should('equal', 401);
                // A miss on the session cookie clears it, so the browser stops sending a dead one.
                // `cy.getCookie` reads once and does not retry: wait for the login page, which is shown after the 401 cleared it.
                else
                    cy.get('#login-page')
                        .should('exist')
                        .then(() => cy.getCookie('__Host-session').should('not.exist'));
            });

            cy.step('the tab says so and sends me to login, remembering where I was going');
            cy.contains('Your session has expired').should('exist');
            cy.get('#login-page').should('exist');
            cy.url().should('include', '/login').and('include', 'continue');
            cy.get('[data-test=user-menu]').should('not.exist');
        });
    });

    it('revoking the current session logs this tab out cleanly', () => {
        cy.step('the customer revokes the session this tab is using');
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.throughFreshPage(() => {
            cy.get(
                '[data-test=session-item]:has([data-test=session-current]) [data-test=session-revoke]'
            ).click();
        });

        cy.step('the tab is signed out, not left showing a dead session, and says what was done');
        cy.contains('Session revoked.').should('exist');
        cy.get('[data-test=nav-login-link]').should('exist');
        cy.getCookie('__Host-session').should('not.exist');

        cy.step('a protected page sends me to login');
        cy.visit('/en/profile');
        cy.url().should('include', '/login');
    });
});
