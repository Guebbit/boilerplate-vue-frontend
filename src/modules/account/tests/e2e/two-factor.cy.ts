/**
 * @module
 * End-to-end 2FA login flow: enroll email as a second factor, sign out, sign back in with a code
 * read from the mailbox, then remove the factor. On a phone the challenge is also met with the
 * consent banner unanswered. `cy.emailTo` reads the demo outbox or, live, the Mailpit inbox; every
 * case opens with `cy.skipUnlessMailbox()`, which skips only a live run that has no Mailpit to read.
 */
import { applyViewport } from '../../../../../tests/support/e2e/apply-viewport';
import { seedAccount } from '../../../../../tests/support/e2e/scenario';
import { expectMailTemplate } from '../../../../../tests/support/e2e/commands';
import {
    loginToChallenge,
    submitBackupCode
} from '../../../../../tests/support/e2e/security-steps';
import { switchStatisticsOn } from '../../../../../tests/support/e2e/statistics';

describe('Two-factor authentication', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('enrolls email, challenges the next login, and accepts the mailed code', function () {
        cy.skipUnlessMailbox();

        // ── Arm email as a second factor ────────────────────────────────────────────
        cy.loginAs('user');
        cy.enrollEmailTwoFactor(seedAccount('user').email);
        cy.get('[data-test=two-factor-armed]').should('contain.text', 'Email');
        cy.get('[data-test="two-factor-remove-email"]').should('exist');

        // ── The next login stops at the challenge, not straight through ────────────
        cy.logout();
        cy.visit('/en/login');
        cy.get('[type=email]').type(seedAccount('user').email);
        cy.get('[type=password]').type(seedAccount('user').password);
        cy.get('form').submit();
        cy.get('#two-factor-challenge-page').should('exist');
        cy.url().should('include', '/login/2fa');

        // ── Send, read, and submit the mailed code ──────────────────────────────────
        cy.askForTwoFactorCode(
            seedAccount('user').email,
            '[data-test=two-factor-challenge-send]',
            '[data-test=two-factor-challenge-code]'
        );
        /**
         * The template is asserted here and only here: it is what pins the login-challenge mail
         * to the right backend template, not something every code read needs to restate. Read
         * after the code arrived, so the newest mail is the one just asked for.
         */
        cy.emailTo(seedAccount('user').email).then((email) => {
            expectMailTemplate(email, 'account.two-factor-code');
        });
        cy.get('[data-test=two-factor-challenge-submit]').click();

        // ── A real session, not just a page change ──────────────────────────────────
        cy.url().should('not.include', '/login');
        cy.get('#home-page').should('exist');
        cy.visit('/en/profile');
        cy.get('#profile-page').should('exist');
    });

    it('a wrong code is refused, and the session never establishes', function () {
        cy.skipUnlessMailbox();

        cy.loginAs('user');
        cy.enrollEmailTwoFactor(seedAccount('user').email);
        cy.logout();

        cy.visit('/en/login');
        cy.get('[type=email]').type(seedAccount('user').email);
        cy.get('[type=password]').type(seedAccount('user').password);
        cy.get('form').submit();
        cy.get('#two-factor-challenge-page').should('exist');

        cy.get('[data-test=two-factor-challenge-code]').type('000000');
        cy.get('[data-test=two-factor-challenge-submit]').click();

        // Refused: still on the challenge, never redirected home.
        cy.get('#two-factor-challenge-page').should('exist');
        cy.url().should('include', '/login/2fa');
    });

    for (const size of ['phone', 'phone-small'] as const) {
        it(`keeps Verify clear of the unanswered consent banner on a ${size}`, () => {
            cy.skipUnlessMailbox();

            cy.loginAs('user');
            cy.enrollEmailTwoFactor(seedAccount('user').email);
            cy.logout();

            // The global hook answers the banner: this case meets it as a first-time visitor.
            switchStatisticsOn();
            cy.clearCookie('analyticsConsent');
            loginToChallenge(seedAccount('user'));
            cy.get('[data-test=analytics-consent-banner]').should('be.visible');
            applyViewport(size);

            cy.get('[data-test=two-factor-challenge-code]').type('000000');
            // No `force`: a banner lying on the button fails the click.
            cy.get('[data-test=two-factor-challenge-submit]').click();
            cy.get('[data-test=two-factor-challenge-submit-error]').should('not.be.empty');
            cy.checkFocusWalk('2FA challenge, consent banner open', { viewport: size });
        });
    }

    it('regenerating backup codes discards the old set and shows a fresh one once', function () {
        cy.skipUnlessMailbox();

        /**
         * ── Enroll by hand: this case needs one of the backup codes to prove the mutation,
         *    and the shared command dismisses that screen without exposing them. ──────────────
         */
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.get('[data-test=two-factor-add-email]').click();
        cy.get('[data-test=two-factor-enroll]').should('be.visible');
        cy.typeMailedTwoFactorCode(seedAccount('user').email, '[data-test=two-factor-enroll-code]');
        cy.get('[data-test=two-factor-enroll-confirm]').click();
        cy.get('[data-test=two-factor-backup-codes]').should('be.visible');

        cy.get('[data-test=backup-codes-list] li')
            .first()
            .invoke('text')
            .then((firstCode) => {
                cy.get('[data-test=backup-codes-confirm-saved]').click();
                cy.get('[data-test=backup-codes-continue]').click();

                // ── Regenerate, proving it with the code just saved ─────────────────────────
                cy.get('[data-test=two-factor-regenerate-codes]').click();
                cy.get('[data-test=app-dialog-confirm]').click();
                cy.get('[data-test=two-factor-code-prompt-input]').type(firstCode.trim());
                cy.get('[data-test=two-factor-code-prompt-submit]').click();

                // ── A fresh set replaces it, shown exactly once ──────────────────────────────
                cy.get('[data-test=two-factor-backup-codes]').should('be.visible');
                cy.get('[data-test=backup-codes-list] li')
                    .first()
                    .invoke('text')
                    .should('not.equal', firstCode);
                cy.get('[data-test=backup-codes-confirm-saved]').click();
                cy.get('[data-test=backup-codes-continue]').click();
                cy.get('[data-test=two-factor-backup-codes]').should('not.exist');

                // ── The old code is dead, not merely different from the new first one ──────
                cy.logout();
                loginToChallenge(seedAccount('user'));
                submitBackupCode(firstCode.trim());
                cy.get('[data-test=two-factor-challenge-submit-error]').should('not.be.empty');
                cy.get('#two-factor-challenge-page').should('exist');
            });
    });

    it('removing the last factor turns 2FA off — the next login goes straight through', function () {
        cy.skipUnlessMailbox();

        /**
         * ── Enroll by hand, rather than through `cy.enrollEmailTwoFactor()`: this case needs
         *    one of the backup codes, shown once, and the shared command dismisses that screen
         *    without exposing them. ──────────────────────────────────────────────────────────
         */
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.get('[data-test=two-factor-add-email]').click();
        cy.get('[data-test=two-factor-enroll]').should('be.visible');
        cy.typeMailedTwoFactorCode(seedAccount('user').email, '[data-test=two-factor-enroll-code]');
        cy.get('[data-test=two-factor-enroll-confirm]').click();
        cy.get('[data-test=two-factor-backup-codes]').should('be.visible');

        // Read one code back before it is gone forever, then finish the enrollment.
        cy.get('[data-test=backup-codes-list] li')
            .first()
            .invoke('text')
            .then((backupCode) => {
                cy.get('[data-test=backup-codes-confirm-saved]').click();
                cy.get('[data-test=backup-codes-continue]').click();

                // ── Remove the only armed factor, proving it with the backup code ──────────
                cy.get('[data-test="two-factor-remove-email"]').click();
                cy.get('[data-test=app-dialog-confirm]').click();
                cy.get('[data-test=two-factor-code-prompt-input]').type(backupCode.trim());
                cy.get('[data-test=two-factor-code-prompt-submit]').click();
            });
        cy.get('[data-test=two-factor-armed]').should('not.exist');

        // ── The next login goes straight through — no challenge left to answer ─────────────
        cy.logout();
        cy.visit('/en/login');
        cy.get('[type=email]').type(seedAccount('user').email);
        cy.get('[type=password]').type(seedAccount('user').password);
        cy.get('form').submit();
        cy.url().should('not.include', '/login');
        cy.get('#home-page').should('exist');
    });
});
