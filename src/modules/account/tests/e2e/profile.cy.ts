/**
 * @module
 * End-to-end self-service account surface: password change, sessions and email
 * verification — run against the real API in its demo profile so the invariants under test (a `current` session flag, an email change parked as `pendingEmail`) are the
 * backend's own.
 *
 * What these specs pin is the page honouring those invariants, not the rules themselves — those
 * are the backend's to test.
 */
import { seedAccount } from '../../../../../tests/support/e2e/scenario';
import { loginDevice, requestAsDevice } from '../../../../../tests/support/e2e/harness';
import {
    byTemplate,
    expectMailTemplate,
    mailedLinkUrl
} from '../../../../../tests/support/e2e/commands';

describe('Profile access', () => {
    it('a guest asking for /profile lands on the login, target remembered', () => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en/profile');

        cy.get('#login-page').should('exist');
        cy.url().should('include', 'continue=');
    });

    it('a token nobody was sent does not verify — the token is the credential', () => {
        /**
         * The confirm route is public (the visitor from the email link is not necessarily
         * signed in), so the token carries all the authority — and one the API never issued
         * into its outbox is refused. The happy guest path lives in registration.cy.ts, where
         * the token comes from an actual signup email.
         */
        cy.visit('/en');
        cy.restore();
        cy.visit('/en/verify-email/confirm#token=a-token-nobody-issued');

        cy.get('[data-test=verify-token] input').should('have.value', 'a-token-nobody-issued');
        cy.get('[data-test=verify-submit]').click();

        // The 422 keeps the visitor on the page; neither the success toast nor the redirect come.
        cy.get('#verify-email-confirm-page').should('exist');
        cy.contains('Email address verified').should('not.exist');
    });
});

/**
 * "Another device" is a second real login, made server-side so the page's own refresh cookie —
 * and which session counts as current — stays untouched (see `loginDevice`).
 */
const loginFromAnotherDevice = () =>
    loginDevice('user').then((device) =>
        expect(device.token, 'the second session').to.be.a('string')
    );

/** Past the life of an access token (600 s). */
const PAST_ACCESS_TOKEN_MS = 11 * 60_000;

/**
 * Has the account with a pending address mail its link again, from its own device, and opens the
 * link here, where somebody else is signed in.
 */
const openLinkOfSomebodyElse = () =>
    loginDevice('pendingEmail').then((device) => {
        requestAsDevice(device, 'POST', '/account/email-change/resend')
            .its('status')
            .should('equal', 200);
        requestAsDevice(device, 'GET', '/account').then(({ body }) => {
            const { pendingEmail } = body as { pendingEmail: string };
            cy.emailTo(pendingEmail).then((email) => {
                cy.visit(mailedLinkUrl(email));
            });
        });
    });

/** Home, told the change was made, and still signed in. */
const expectStillSignedIn = () => {
    cy.get('#home-page').should('exist');
    cy.contains('Email address changed').should('exist');
    cy.get('[data-test=user-menu]').should('exist');
    cy.get('body').should('not.contain.text', 'Your session has expired');
};

describe('Profile about and permissions', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('a customer sees when the account was created', () => {
        cy.loginAs('user');
        cy.visit('/en/profile');

        // A formatted date carries its year, whatever the locale's order.
        cy.get('[data-test=profile-about-created]').invoke('text').should('match', /\d{4}/);
        cy.get('[data-test=profile-permissions]').should('exist');
    });

    it('a staff role lists what it may do in this site, and no installation group', () => {
        cy.loginAs('editor');
        cy.visit('/en/profile');

        cy.get('[data-test=permission-row][data-subject=Note]').should('exist');
        cy.get('[data-test=permissions-platform]').should('not.exist');
    });
});

describe('Profile self-service', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.get('#profile-page').should('exist');
    });

    describe('language preference', () => {
        it('saving a language switches the page and survives the next sign-in', () => {
            cy.get('[data-test=profile-language]').click();
            cy.get('.v-overlay-container').contains('.v-list-item', 'italian').click();
            cy.get('#profile-page form button[type=submit]').first().click();

            /**
             * Both halves of a language switch: the runtime, and the `:locale` segment the
             * route guard re-applies on the next navigation. Without the second the page would
             * read Italian until the visitor clicked anything at all.
             */
            cy.url().should('include', '/it/');
            cy.contains('Salva modifiche').should('exist');

            /**
             * The point of storing it on the record rather than in the tab: a fresh session
             * opens in the language the visitor chose. `loginAs` starts at `/en/login`, so the
             * Italian landing is the record's doing and not a leftover URL.
             *
             * Matched with an anchor rather than `include '/it/'`: login lands on Home, whose
             * path is `/it` with nothing after it.
             */
            cy.logout();
            cy.loginAs('user');
            cy.url().should('match', /\/it(\/|$)/);
        });
    });

    describe('password change', () => {
        it('changes the password through the current-password flow', () => {
            cy.get('[data-test=toggle-change-password]').click();
            /**
             * the demo customer's real one; the new one satisfies `usersPasswordSchema` — the
             * submit is not disabled behind an invalid form, it reveals the errors, so the fixture
             * must pass them.
             */
            cy.get('[data-test=current-password] input')
                .should('not.be.disabled')
                .type(seedAccount('user').password);
            cy.get('[data-test=new-password] input')
                .should('not.be.disabled')
                .type('BrandNew_Secret1!');
            cy.get('[data-test=new-password-confirm] input')
                .should('not.be.disabled')
                .type('BrandNew_Secret1!');
            cy.get('[data-test=submit-password-change]').click();

            cy.contains('Password changed').should('exist');
        });

        it('surfaces a wrong current password as an error, not a logout', () => {
            cy.get('[data-test=toggle-change-password]').click();
            cy.get('[data-test=current-password] input')
                .should('not.be.disabled')
                .type('wrong-password');
            cy.get('[data-test=new-password] input')
                .should('not.be.disabled')
                .type('BrandNew_Secret1!');
            cy.get('[data-test=new-password-confirm] input')
                .should('not.be.disabled')
                .type('BrandNew_Secret1!');
            cy.get('[data-test=submit-password-change]').click();

            /**
             * The alert shows the API's own sentence (`errors[0].message`), never the HTTP phrase
             * the envelope's top-level `message` carries; it is inline next to the form rather
             * than a toast, and the session survives — the page is still the profile.
             */
            cy.get('[data-test=password-change-error]')
                .should('not.be.empty')
                .and('not.contain.text', 'Unprocessable Entity');
            cy.get('#profile-page').should('exist');
        });
    });

    describe('sessions', () => {
        it('lists the live sessions with the current one flagged', () => {
            loginFromAnotherDevice();
            cy.reload();

            cy.get('[data-test=sessions-list] [data-test=session-item]').should('have.length', 2);
            cy.get('[data-test=session-current]').should('have.length', 1);
        });

        it('revokes another device and the list agrees', () => {
            loginFromAnotherDevice();
            cy.reload();

            cy.get('[data-test=session-item]')
                .not(':has([data-test=session-current])')
                .find('[data-test=session-revoke]')
                .click();

            cy.get('[data-test=sessions-list] [data-test=session-item]').should('have.length', 1);
            cy.get('[data-test=session-current]').should('have.length', 1);
        });
    });

    describe('email verification', () => {
        it('shows no banner for a verified seed account', () => {
            cy.get('[data-test=verify-banner]').should('not.exist');
        });

        it('an email change leaves the account verified, and shows no banner', () => {
            // Wait for hydration the way a person does: type only once the record shows.
            cy.get('#profile-page [type=email]').should('have.value', seedAccount('user').email);
            cy.get('[data-test=profile-new-email] input')
                .should('not.be.disabled')
                .type('fresh-address@example.com');
            cy.get('[data-test=profile-email-change-submit]').click();

            /*
             * The API parks the new address in `pendingEmail` and leaves `email`/`verifiedAt` alone
             * until a token proves it, so asking for a change never unverifies the account. No
             * banner, because nothing about the CURRENT address changed. The notice naming the
             * new address is the proof the request went through: without it this case would pass on
             * a rejected change too.
             */
            cy.get('[data-test=pending-email-notice]').should(
                'contain.text',
                'fresh-address@example.com'
            );
            cy.get('[data-test=verify-banner]').should('not.exist');
        });

        /*
         * The token-spends-and-the-banner-goes arc is NOT here: it needs an account that never
         * proved its address, and an email change does not produce one. `registration.cy.ts`
         * owns it end to end — "an unverified account shows the banner until the emailed token
         * is spent" — from the signup that actually creates that state.
         */

        it('confirming the mailed link swaps the pending address into the live one', () => {
            cy.skipUnlessMailbox();
            cy.get('#profile-page [type=email]').should('have.value', seedAccount('user').email);
            cy.get('[data-test=profile-new-email] input')
                .should('not.be.disabled')
                .type('new-address@example.com');
            cy.get('[data-test=profile-email-change-submit]').click();

            /**
             * Same template as signup verification — only the link's kind differs — so the
             * outbox is read the same way `registration.cy.ts` reads its own.
             */
            cy.emailTo('new-address@example.com').then((email) => {
                expectMailTemplate(email, 'account.verify-request');
                cy.visit(mailedLinkUrl(email));
            });
            // This tab is signed in: the confirm ends its session, and the toast crosses the load.
            cy.throughFreshPage(() => {
                cy.get('[data-test=email-change-submit]').click();
            });
            cy.get('#login-page').should('exist');
            cy.contains('Email address changed').should('exist');
            cy.get('body').should('not.contain.text', 'Your session has expired');

            /**
             * A changed address ends every session — the backend revokes them all, the same
             * treatment a changed password gets — so the proof is a fresh sign-in with the NEW
             * address and the unchanged password, and the profile showing it.
             */
            cy.get('[type=email]').should('not.be.disabled').clear();
            cy.get('[type=email]').should('not.be.disabled').type('new-address@example.com');
            cy.get('[type=password]').should('not.be.disabled').type(seedAccount('user').password);
            cy.get('form').submit();
            cy.url().should('not.include', '/login');
            cy.visit('/en/profile');
            cy.get('#profile-page [type=email]').should('have.value', 'new-address@example.com');
        });

        it('leaves somebody else signed in when their browser confirms another address', () => {
            cy.skipUnlessMailbox();
            openLinkOfSomebodyElse();

            cy.get('[data-test=email-change-submit]').click();

            expectStillSignedIn();
        });

        it('keeps them too when the page was open longer than the access token lives', () => {
            cy.skipUnlessMailbox();
            cy.skipUnlessDemo();
            openLinkOfSomebodyElse();
            cy.travel(PAST_ACCESS_TOKEN_MS);

            cy.get('[data-test=email-change-submit]').click();

            expectStillSignedIn();
        });
    });

    describe('account deletion', () => {
        it('locks the account at once, and the emailed link restores it', () => {
            cy.skipUnlessMailbox();
            cy.get('[data-test=profile-delete-account] button').click();
            cy.throughFreshPage(() => {
                cy.get('[data-test=app-dialog-confirm]').click();
            });
            // The session is gone with the lock: the visitor lands Home and is told when.
            cy.get('#home-page').should('exist');
            cy.contains('Your account is locked and will be erased on').should('exist');

            cy.emailTo(seedAccount('user').email).then((email) => {
                expectMailTemplate(email, 'account.deletion-scheduled');
                cy.visit(mailedLinkUrl(email));
            });
            cy.get('#account-restore-page button[type=submit]').click();
            cy.contains('Your account is restored').should('exist');

            // Restoring signs nobody in; the same credentials do.
            cy.get('#login-page').should('exist');
            cy.get('[type=email]').should('not.be.disabled').type(seedAccount('user').email);
            cy.get('[type=password]').should('not.be.disabled').type(seedAccount('user').password);
            cy.get('form').submit();
            cy.url().should('not.include', '/login');
        });

        it('lets the owner sign in during the grace period and restore the account from the sign-in', () => {
            cy.skipUnlessMailbox();
            cy.get('[data-test=profile-delete-account] button').click();
            cy.throughFreshPage(() => {
                cy.get('[data-test=app-dialog-confirm]').click();
            });
            cy.get('#home-page').should('exist');

            // The same credentials are not refused: the sign-in offers to restore instead.
            cy.visit('/en/login');
            cy.get('[type=email]').should('not.be.disabled').type(seedAccount('user').email);
            cy.get('[type=password]').should('not.be.disabled').type(seedAccount('user').password);
            cy.get('form').submit();
            cy.get('#account-restore-challenge-page').should('exist');
            cy.get('[data-test=account-restore-challenge-restore]').click();

            cy.get('#home-page').should('exist');
            cy.visit('/en/profile');
            cy.get('#profile-page').should('exist');

            // The inbox also holds the deletion mail: the restored mail is found by what it says.
            cy.emailTo(
                seedAccount('user').email,
                byTemplate('account.restored', 'Your account is restored')
            ).then((email) => {
                expectMailTemplate(email, 'account.restored');
            });
        });
    });
});
