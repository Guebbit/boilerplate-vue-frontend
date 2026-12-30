/**
 * @module
 * End-to-end registration arc across page reloads: signup lands SIGNED IN as `unverified`, then
 * the emailed token is spent as a guest, then the password gate is proven real (wrong password
 * refused, right one accepted).
 *
 * The arc deliberately crosses page reloads the way the real flow does: the verification link is
 * "opened from the inbox" (`cy.emailTo` reads the demo outbox or, live, Mailpit, and
 * `mailedLinkUrl` pulls the actual mailed URL out of it), a fresh page load, so the account has to
 * genuinely exist server-side for the second half to work. The logout in the middle is what makes
 * the token-spending half a GUEST's — the link is opened from a mailbox, which may not be on the
 * device that signed up.
 *
 * The second story is the typo: an address mistyped at signup, corrected in the profile and proved
 * from the right mailbox.
 */
import { applyViewport } from '../../../../../tests/support/e2e/apply-viewport';
import { expectMailTemplate, mailedLinkUrl } from '../../../../../tests/support/e2e/commands';
import { loginDeviceWith, requestAsDevice } from '../../../../../tests/support/e2e/harness';
import { signUp } from '../../../../../tests/support/e2e/steps';

describe('Registration', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('a visitor signs up, spends the emailed token as a guest, and logs in verified', function () {
        cy.skipUnlessMailbox();

        // ── Sign up ─────────────────────────────────────────────────────────────────
        cy.visit('/en/signup');
        cy.get('[type=email]').should('not.be.disabled').clear();
        cy.get('[type=email]').should('not.be.disabled').type('new.customer@example.com');
        cy.get('[type=password]').eq(0).should('not.be.disabled').type('BrandNew_Pass1!');
        cy.get('[type=password]').eq(1).should('not.be.disabled').type('BrandNew_Pass1!');
        /**
         * Specifically the required one: a second, optional checkbox (`analyticsConsent`) now
         * shares this form, and `[type=checkbox]` would check both.
         */
        cy.get('[data-test=signup-terms-accepted] input[type=checkbox]').check();
        cy.get('#signup-page button[type="submit"]').click();

        /**
         * Signed in from the first moment: `POST /account/signup` sets the session cookies, so
         * the new account lands on Home as `unverified` — wearing the banner, not shut out.
         */
        cy.get('#home-page').should('exist');
        cy.get('[data-test=verify-banner]').should('exist');

        // Back to being a guest, so the emailed link below is opened the way a real one is.
        cy.logout();

        // ── The verification email ──────────────────────────────────────────────────
        cy.emailTo('new.customer@example.com').then((email) => {
            expectMailTemplate(email, 'account.verify-request');
            // Following the link is a fresh page load, as a guest — the token is the credential.
            cy.visit(mailedLinkUrl(email));
        });
        cy.get('[data-test=verify-submit]').click();
        cy.contains('Email address verified').should('exist');
        cy.get('#home-page').should('exist');

        // ── The password gate is real: wrong one refused, right one in ──────────────
        cy.visit('/en/login');
        cy.get('[type=email]').should('not.be.disabled').clear();
        cy.get('[type=email]').should('not.be.disabled').type('new.customer@example.com');
        cy.get('[type=password]').should('not.be.disabled').clear();
        cy.get('[type=password]').should('not.be.disabled').type('not-what-was-chosen');
        cy.get('form').submit();
        cy.get('#login-page').should('exist');
        cy.url().should('include', '/login');

        cy.get('[type=password]').should('not.be.disabled').clear();
        cy.get('[type=password]').should('not.be.disabled').type('BrandNew_Pass1!');
        cy.get('form').submit();
        cy.url().should('not.include', '/login');

        /**
         * Verified at the end of the arc: the banner has nothing to ask for. Asked before any
         * reload, for the reason the second story gives.
         */
        cy.get('[data-test=user-menu]').should('exist');
        cy.get('[data-test=verify-banner]').should('not.exist');
    });

    it('drops the banner when the address is proved elsewhere and the tab is looked at again', function () {
        cy.skipUnlessMailbox();

        cy.visit('/en/signup');
        cy.get('[type=email]').should('not.be.disabled').type('two.tabs@example.com');
        cy.get('[type=password]').eq(0).should('not.be.disabled').type('Another_Pass1!');
        cy.get('[type=password]').eq(1).should('not.be.disabled').type('Another_Pass1!');
        cy.get('[data-test=signup-terms-accepted] input[type=checkbox]').check();
        cy.get('#signup-page button[type="submit"]').click();
        cy.get('[data-test=verify-banner]').should('exist');
        cy.window().then((win) => Object.assign(win, { sameDocument: true }));

        // Proved with no part of this tab in it, as the mail's link opened elsewhere would.
        cy.emailTo('two.tabs@example.com').then((email) => {
            const { hash } = new URL(mailedLinkUrl(email));
            const token = new URLSearchParams(hash.slice(1)).get('token');
            loginDeviceWith('two.tabs@example.com', 'Another_Pass1!').then((device) => {
                requestAsDevice(device, 'POST', '/account/email-verification/confirm', { token })
                    .its('status')
                    .should('equal', 204);
            });
        });

        cy.document().then((page) => page.dispatchEvent(new Event('visibilitychange')));
        cy.get('[data-test=verify-banner]').should('not.exist');
        cy.window().should('have.property', 'sameDocument', true);
    });

    it('an unverified account shows the banner until it proves an address, a mistyped one corrected', function () {
        cy.skipUnlessMailbox();

        cy.visit('/en/signup');
        cy.get('[type=email]').should('not.be.disabled').clear();
        cy.get('[type=email]').should('not.be.disabled').type('slow.reader@example.com');
        cy.get('[type=password]').eq(0).should('not.be.disabled').type('Another_Pass1!');
        cy.get('[type=password]').eq(1).should('not.be.disabled').type('Another_Pass1!');
        /**
         * Specifically the required one: a second, optional checkbox (`analyticsConsent`) now
         * shares this form, and `[type=checkbox]` would check both.
         */
        cy.get('[data-test=signup-terms-accepted] input[type=checkbox]').check();
        cy.get('#signup-page button[type="submit"]').click();

        /**
         * No login step at all: the banner is up before the visitor has touched their inbox,
         * which is the point — a warning first met at the till arrives too late.
         */
        cy.get('#home-page').should('exist');
        cy.get('[data-test=verify-banner]').should('exist');
        cy.visit('/en/profile');
        cy.get('[data-test=verify-banner]').should('exist');

        /**
         * Pressing Resend hands back the server's own cooldown, and the button honours it rather
         * than letting the next press spend a 429.
         */
        cy.get('[data-test=verify-resend]').click();
        cy.get('[data-test=verify-resend]').should('be.disabled');

        // The address was mistyped: the right one is typed in the profile and proved from its mailbox.
        cy.get('[data-test=profile-new-email] input')
            .should('not.be.disabled')
            .type('slow.raeder@example.com');
        cy.get('[data-test=profile-email-change-submit]').click();
        cy.get('[data-test=pending-email-notice]').should(
            'contain.text',
            'slow.raeder@example.com'
        );
        cy.emailTo('slow.raeder@example.com').then((email) => {
            cy.visit(mailedLinkUrl(email));
        });
        // This tab is signed in: the confirmation ends its session.
        cy.throughFreshPage(() => {
            cy.get('[data-test=email-change-submit]').click();
        });
        cy.get('#login-page').should('exist');

        cy.get('[type=email]').should('not.be.disabled').type('slow.raeder@example.com');
        cy.get('[type=password]').should('not.be.disabled').type('Another_Pass1!');
        cy.get('form').submit();
        cy.url().should('not.include', '/login');
        /**
         * Asked before any reload: the banner is a lazy chunk, loaded with the shell by now, while
         * after a reload "no banner" would pass before it ever arrived.
         */
        cy.get('[data-test=user-menu]').should('exist');
        cy.get('[data-test=verify-banner]').should('not.exist');
        cy.visit('/en/profile');
        cy.get('#profile-page [type=email]').should('have.value', 'slow.raeder@example.com');
    });

    it('a long address stays inside the banner on a phone, with the button under the text', () => {
        // 43 characters: the form sends the address as the username too, which stops at 50.
        const email = `${'a'.repeat(31)}@example.com`;

        applyViewport('phone-small');
        signUp(email, 'Another_Pass1!');

        cy.get('[data-test=verify-banner]').should('contain.text', email);
        cy.get('[data-test=verify-banner] .v-alert__content').should(([content]) => {
            expect(content.scrollWidth).to.be.at.most(content.clientWidth);
        });
        cy.get('[data-test=verify-banner] .v-alert__content').then(([content]) => {
            cy.get('[data-test=verify-resend]').should(([button]) => {
                expect(button.getBoundingClientRect().top).to.be.at.least(
                    content.getBoundingClientRect().bottom
                );
            });
            cy.get('[data-test=verify-resend] .v-btn__content').should(([label]) => {
                expect(label.getBoundingClientRect().left).to.be.closeTo(
                    content.getBoundingClientRect().left,
                    1
                );
            });
        });
        cy.document().should(({ documentElement: page }) => {
            expect(page.scrollWidth).to.be.at.most(page.clientWidth);
        });
    });
});
