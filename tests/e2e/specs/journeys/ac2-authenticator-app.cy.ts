// requires-module: account
/**
 * @module
 * AC2 · An authenticator app (TOTP). The customer enrols an authenticator from the secret the
 * enrolment screen shows, signs in with a code, replaces the authenticator using a backup code
 * (the lost-phone route), and finally turns 2FA off with a code from the new one, after which
 * login asks for nothing.
 *
 * The code an app would show is computed in Cypress' Node process with the same `otplib` the
 * backend verifies with (`totpCodeFor`). The backend accepts a step only once and one step of
 * drift either way, so each later code is minted a step ahead. One real 30-second wait after the
 * replace puts the old app's code inside the window again, so only the swap can refuse it. A replace that is started and abandoned leaves the
 * old app signing in, and a backup-code sign-in mails the count left. Runs on both profiles; only
 * the mail case needs a mailbox.
 */
import { byTemplate } from '../../../support/e2e/commands';
import { mailMentions } from '../../../../scripts/e2e/mail-message';
import { loginDevice, refreshDevice, totpCodeFor } from '../../../support/e2e/harness';
import {
    confirmEnrolment,
    dismissBackupCodes,
    loginToChallenge,
    revealedBackupCodes,
    secretOnScreen,
    submitBackupCode,
    submitLoginForm
} from '../../../support/e2e/security-steps';

/** Longer than one TOTP step, so the next code is genuinely newer than the last one used. */
const ONE_STEP_MS = 31_000;

/**
 * Signs in to the challenge page and answers it with one code.
 *
 * @param account - the login
 * @param account.email - the address
 * @param account.password - the password
 * @param code - the six digits to try
 */
const signInWithCode = (account: { email: string; password: string }, code: string): void => {
    loginToChallenge(account);
    cy.get('[data-test=two-factor-challenge-code] input').type(code);
    cy.get('[data-test=two-factor-challenge-submit]').click();
};

describe('AC2 · An authenticator app', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('enrols from the secret, signs in with a code, replaces it with a backup code, and turns 2FA off', () => {
        cy.accountOf('user').then((account) => {
            cy.step('the customer is signed in on this tab and on another device');
            cy.loginAs('user');
            loginDevice('user').then((otherDevice) => {
                cy.step('the customer adds an authenticator and reads the secret off the screen');
                cy.visit('/en/profile');
                cy.get('[data-test=two-factor-add-totp]').click();
                secretOnScreen().then((first) => {
                    cy.step('a wrong code is refused, and the right one arms it');
                    confirmEnrolment('000000');
                    cy.get('[data-test=two-factor-enroll-error]').should('not.be.empty');
                    totpCodeFor(first, 0).then(confirmEnrolment);
                    cy.get('[data-test=two-factor-backup-codes]').should('be.visible');
                    cy.get('[data-test=backup-codes-copy]').should('be.visible');
                    cy.get('[data-test=backup-codes-download]').should('be.visible');
                    revealedBackupCodes().then((backupCodes) => {
                        dismissBackupCodes();
                        cy.get('[data-test=two-factor-armed]').should('exist');

                        cy.step('arming ended the other device and kept this tab');
                        refreshDevice(otherDevice).its('status').should('equal', 401);
                        cy.get('#profile-page').should('exist');
                        cy.reload();
                        cy.get('[data-test=user-menu]').should('exist');

                        cy.step('at login a wrong code is refused, the right one signs in');
                        cy.logout();
                        loginToChallenge(account);
                        cy.get('[data-test=two-factor-challenge-send]').should('not.exist');
                        cy.get('[data-test=two-factor-challenge-code] input').type('000000');
                        cy.get('[data-test=two-factor-challenge-submit]').click();
                        cy.get('[data-test=two-factor-challenge-submit-error]').should(
                            'not.be.empty'
                        );
                        cy.get('#two-factor-challenge-page').should('exist');
                        cy.get('[data-test=two-factor-challenge-code] input').clear();
                        totpCodeFor(first, 1).then((code) => {
                            cy.get('[data-test=two-factor-challenge-code] input').type(code);
                        });
                        cy.get('[data-test=two-factor-challenge-submit]').click();
                        cy.get('#home-page').should('exist');

                        cy.step(
                            'the phone is lost: replace the authenticator, proved with a backup code'
                        );
                        cy.visit('/en/profile');
                        cy.get('[data-test=two-factor-replace-totp]').click();
                        cy.get('[data-test=app-dialog-confirm]').click();
                        cy.get('[data-test=two-factor-code-prompt-input] input').type(
                            backupCodes[0]
                        );
                        cy.get('[data-test=two-factor-code-prompt-submit]').click();
                        secretOnScreen().then((second) => {
                            expect(second, 'a fresh secret').to.not.equal(first);
                            totpCodeFor(second, 0).then(confirmEnrolment);
                            cy.get('[data-test=two-factor-enroll]').should('not.exist');
                            cy.get('[data-test=two-factor-armed]').should('exist');

                            cy.step('the old authenticator no longer signs in; the new one does');
                            /**
                             * The confirm used this step. In the next, the old app's code is one the
                             * server would accept from a live secret: only the swap can refuse it.
                             */
                            // eslint-disable-next-line cypress/no-unnecessary-waiting -- the backend accepts a TOTP step once, and only real time makes the next one newer
                            cy.wait(ONE_STEP_MS);
                            cy.logout();
                            totpCodeFor(first, 1).then((stale) => {
                                signInWithCode(account, stale);
                            });
                            cy.get('[data-test=two-factor-challenge-submit-error]').should(
                                'not.be.empty'
                            );
                            cy.get('#two-factor-challenge-page').should('exist');
                            cy.get('[data-test=two-factor-challenge-code] input').clear();
                            totpCodeFor(second, 0).then((code) => {
                                cy.get('[data-test=two-factor-challenge-code] input').type(code);
                            });
                            cy.get('[data-test=two-factor-challenge-submit]').click();
                            cy.get('#home-page').should('exist');

                            cy.step('turning 2FA off asks for a code from the new authenticator');
                            cy.visit('/en/profile');
                            cy.get('[data-test=two-factor-disable-all]').click();
                            cy.get('[data-test=app-dialog-confirm]').click();
                            totpCodeFor(second, 1).then((code) => {
                                cy.get('[data-test=two-factor-code-prompt-input] input').type(code);
                            });
                            cy.get('[data-test=two-factor-code-prompt-submit]').click();
                            cy.get('[data-test=two-factor-armed]').should('not.exist');

                            cy.step('and the next login asks for no code at all');
                            cy.logout();
                            submitLoginForm(account.email, account.password);
                            cy.get('#home-page').should('exist');
                        });
                    });
                });
            });
        });
    });

    it('keeps the old authenticator signing in from the moment a replace starts until it is confirmed', () => {
        cy.accountOf('user').then((account) => {
            cy.loginAs('user');
            cy.visit('/en/profile');
            cy.get('[data-test=two-factor-add-totp]').click();
            secretOnScreen().then((first) => {
                totpCodeFor(first, 0).then(confirmEnrolment);
                revealedBackupCodes().then((backupCodes) => {
                    dismissBackupCodes();

                    cy.step('a replace is started, proved with a backup code, and abandoned');
                    cy.get('[data-test=two-factor-replace-totp]').click();
                    cy.get('[data-test=app-dialog-confirm]').click();
                    cy.get('[data-test=two-factor-code-prompt-input] input').type(backupCodes[0]);
                    cy.get('[data-test=two-factor-code-prompt-submit]').click();
                    secretOnScreen().then((second) => {
                        expect(second, 'a fresh secret').to.not.equal(first);
                        cy.get('[data-test=two-factor-enroll-cancel]').click();
                        cy.get('[data-test=two-factor-armed]').should('exist');

                        cy.step('the old authenticator still signs in: nothing was disarmed');
                        cy.logout();
                        totpCodeFor(first, 1).then((code) => {
                            signInWithCode(account, code);
                        });
                        cy.get('#home-page').should('exist');
                    });
                });
            });
        });
    });

    it('signing in with a backup code mails the owner how many are left', () => {
        cy.skipUnlessMailbox();

        cy.accountOf('user').then((account) => {
            cy.loginAs('user');
            cy.visit('/en/profile');
            cy.get('[data-test=two-factor-add-totp]').click();
            secretOnScreen().then((first) => {
                totpCodeFor(first, 0).then(confirmEnrolment);
                revealedBackupCodes().then((backupCodes) => {
                    dismissBackupCodes();

                    cy.step('a backup code stands in for the app at login');
                    cy.logout();
                    loginToChallenge(account);
                    submitBackupCode(backupCodes[0]);
                    cy.get('#home-page').should('exist');

                    cy.step('the owner is told, with the count left');
                    // The body text, not `lines`: an inbox's `lines` holds only the code and the link.
                    cy.emailTo(
                        account.email,
                        (mail) =>
                            byTemplate('account.two-factor-backup-code-used')(mail) &&
                            mailMentions(mail, 'Backup codes left: 9.')
                    );
                });
            });
        });
    });
});
