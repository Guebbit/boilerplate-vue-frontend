// requires-module: account
/**
 * @module
 * AC26 · A provider account proves it is the owner by mail before it arms an authenticator. It has
 * no password, so the re-auth dialog offers a code mailed to its address: "send code" (locked for
 * the server's cooldown afterwards), a wrong code is refused in words about the code and the
 * dialog stays, and the right one lets the guarded action go through. The action here is adding an
 * authenticator app, which `requireFreshAuth('critical')` guards, walked until the app is armed.
 *
 * Demo only: the fake OAuth provider exists only there, and time passes by moving the demo
 * backend's clock (`cy.travel`), past the 300 s window that guards money and credentials.
 */

import {
    confirmEnrolment,
    dismissBackupCodes,
    secretOnScreen
} from '../../../support/e2e/security-steps';

/** Past the critical window (300 s), inside the access token's own life (600 s). */
const PAST_CRITICAL_MS = 400_000;

/** The address the fake provider hands back, pre-verified. */
const PROVIDER_EMAIL = 'oauth.demo@example.com';

describe('AC26 · A provider account proves it is the owner by mail', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('sends a code with a cooldown, refuses a wrong one, and arms the authenticator once the mailed one is right', () => {
        cy.skipUnlessDemo();

        cy.step('a new visitor signs in through the provider');
        cy.visit('/en/login');
        cy.get('[data-test=oauth-fake]').click();
        cy.get('#home-page').should('exist');

        cy.step('the fresh-login window lapses, and adding an authenticator opens the dialog');
        cy.travel(PAST_CRITICAL_MS);
        cy.visit('/en/profile');
        cy.intercept('POST', '**/account/2fa/methods/totp/setup').as('setup');
        cy.get('[data-test=two-factor-add-totp]').click();
        cy.wait('@setup').its('response.statusCode').should('equal', 401);
        cy.get('[data-test=reauth-dialog]').should('be.visible');

        cy.step('the dialog is no dead end: no password field, a way to get a code');
        cy.get('[data-test=reauth-dialog-password]').should('not.exist');
        cy.get('[data-test=reauth-dialog-code]').should('be.visible');
        cy.get('[data-test=reauth-dialog-submit]').should('be.disabled');

        cy.step('sending the code locks the button for the server’s own cooldown');
        cy.intercept('POST', '**/account/reauth/methods/email/send').as('send');
        cy.get('[data-test=reauth-dialog-send]').click();
        cy.wait('@send').its('response.statusCode').should('equal', 200);
        cy.get('[data-test=reauth-dialog-sent]').should('be.visible');
        cy.get('[data-test=reauth-dialog-send]').should('be.disabled');

        cy.step('a wrong code is refused, in words about the code, and the dialog stays');
        cy.get('[data-test=reauth-dialog-code] input').type('000000');
        cy.get('[data-test=reauth-dialog-submit]').click();
        cy.get('[data-test=reauth-dialog-code] .v-messages__message')
            .should('exist')
            .and('not.contain.text', 'password');
        cy.get('[data-test=reauth-dialog]').should('be.visible');

        cy.step('the mailed code lets the action through: the enrolment opens');
        cy.intercept('POST', '**/account/reauth').as('reauth');
        cy.typeMailedTwoFactorCode(PROVIDER_EMAIL, '[data-test=reauth-dialog-code] input');
        cy.get('[data-test=reauth-dialog-submit]').click();
        cy.wait('@reauth').its('response.statusCode').should('equal', 200);
        cy.get('[data-test=two-factor-enroll]').should('exist');

        cy.step('the app is armed with the code it shows, and still is after a reload');
        // This journey moved the server's clock, so the code is minted for its time, not ours.
        secretOnScreen().then((secret) => {
            cy.env(['apiUrl']).then(({ apiUrl }) => {
                cy.task<string>('loginTotpCode', { secret, apiUrl: String(apiUrl) }).then(
                    confirmEnrolment
                );
            });
        });
        cy.get('[data-test=two-factor-backup-codes]').should('be.visible');
        dismissBackupCodes();
        cy.reload();
        cy.get('[data-test=two-factor-armed]').should('exist');
    });
});
