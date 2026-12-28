// requires-module: account, users
/**
 * @module
 * AC20 · The link in my mail went stale. A mailed link is good for a while and once: a verify link
 * dies after a day (longer on an account the backend is counting down, which the seeded one here is
 * not), a reset link after an hour, a restore link the moment it is used. Each dead
 * link answers on its own page, in words, and a fresh request works. The last half is the invite:
 * an admin creates a user (a setup mail always goes out), and the recipient sets a password from it,
 * days later too. After seven days that link is dead, and "Forgot password?" gets the person in.
 *
 * Time passes by moving the demo backend's clock (`cy.travel`), so this is a demo-only journey.
 * The windows are the backend's `NODE_EMAIL_VERIFY_TTL_MS` (24 h) and `NODE_PASSWORD_RESET_TTL_MS`
 * (1 h); a restore link lives until the account's deletion date (`purgeAt`), and the invite's
 * seven days are fixed in the code.
 */
import { expectMailTemplate, mailedLinkUrl } from '../../../support/e2e/commands';
import { carriesAnotherLink, signInWith, signUp } from '../../../support/e2e/steps';

/** Past the reset window (1 h), well inside the verify window (24 h). */
const PAST_AN_HOUR_MS = 2 * 60 * 60 * 1000;

/** Enough more, on top of {@link PAST_AN_HOUR_MS}, to be past the verify window too. */
const PAST_A_DAY_MS = 23 * 60 * 60 * 1000;

/** One day. */
const DAY_MS = 24 * 60 * 60 * 1000;

/** What the dead password page says. */
const DEAD_PASSWORD_LINK = 'This link no longer works.';

/** How every other dead link starts. */
const DEAD_LINK =
    'This link does not work. It was already used, it is too old, a newer one replaced it, or it was not copied whole.';

/** The address of the account made to delete itself. */
const DOOMED_EMAIL = 'doomed.link@example.com';

/** Its password, and any password that clears the strength rule. */
const PASSWORD = 'Stale_Link_Pass1!';

/** The password set from a fresh reset link. */
const RESET_PASSWORD = 'Rewritten_Pass1!';

/** The invited user's address, and the password they choose from the invite. */
const INVITEE_EMAIL = 'invited.person@example.com';

/** The password the invitee sets. */
const INVITEE_PASSWORD = 'Invited_Pass1!';

/** A second invited person, who opens the invite after it has ended. */
const LATE_EMAIL = 'late.invitee@example.com';

/**
 * Opens a mailed link and presses the page's confirm button.
 *
 * @param link - the link as mailed
 * @param submit - the confirm button's selector on that page
 */
const followAndConfirm = (link: string, submit: string): void => {
    cy.visit(link);
    cy.get(submit).click();
};

/**
 * On the admin's create page, makes an account with no password, which mails the setup link.
 *
 * @param email - the new person's address
 * @param username - their username
 */
const invite = (email: string, username: string): void => {
    cy.visit('/en/users/create');
    cy.get('[data-test=user-email] input').type(email);
    cy.get('[data-test=user-username] input').type(username);
    cy.get('#user-create-page button[type=submit]').click();
    cy.url().should('not.include', '/create');
};

/**
 * On the reset/setup page already open, types a new password twice and submits.
 *
 * @param password - the password to set
 * @param acceptTerms - tick the Terms box first, as the setup page of a staff-created account asks
 */
const setPasswordFromLink = (password: string, acceptTerms = false): void => {
    cy.get('#password-reset-confirm-page [type=password]')
        .eq(0)
        .should('not.be.disabled')
        .type(password);
    cy.get('#password-reset-confirm-page [type=password]').eq(1).type(password);
    if (acceptTerms)
        cy.get('[data-test=password-reset-terms-accepted] input[type=checkbox]')
            .should('not.be.checked')
            .check();
    cy.get('#password-reset-confirm-page button[type=submit]').click();
};

/**
 * Asks for a password-reset mail from the public form.
 *
 * @param email - the account's address
 */
const requestReset = (email: string): void => {
    cy.visit('/en/password-reset');
    cy.get('#password-reset-request-page [type=email]').should('not.be.disabled').type(email);
    cy.get('#password-reset-request-page button[type=submit]').click();
    cy.contains('If the account exists').should('exist');
};

describe('AC20 · The link in my mail went stale', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('a day-old verify link, an hour-old reset link and a used restore link each say so; fresh ones work; an invite sets a password for seven days', () => {
        cy.skipUnlessDemo();

        cy.step('an unverified customer asks for the verify mail, and someone asks for a reset');
        cy.loginAs('unverified');
        cy.get('[data-test=verify-resend]').should('not.be.disabled').click();
        cy.accountOf('unverified').then(({ email }) => {
            cy.emailTo(email).then((mail) => {
                expectMailTemplate(mail, 'account.verify-request');
                cy.wrap(mailedLinkUrl(mail)).as('verifyLink');
            });
        });
        cy.logout();
        cy.accountOf('user').then(({ email }) => {
            requestReset(email);
            cy.emailTo(email).then((mail) => {
                expectMailTemplate(mail, 'account.reset-request');
                cy.wrap(mailedLinkUrl(mail)).as('resetLink');
            });
        });

        cy.step('a restore link used once is dead the second time');
        signUp(DOOMED_EMAIL, PASSWORD);
        cy.visit('/en/profile');
        cy.get('[data-test=profile-delete-account] button').click();
        cy.throughFreshPage(() => {
            cy.get('[data-test=app-dialog-confirm]').click();
        });
        cy.emailTo(DOOMED_EMAIL, (mail) => mail.template === 'account.deletion-scheduled').then(
            (mail) => {
                const link = mailedLinkUrl(mail);
                followAndConfirm(link, '#account-restore-page button[type=submit]');
                // Restoring signs nobody in: the page lands on the login screen.
                cy.get('#login-page').should('exist');
                followAndConfirm(link, '#account-restore-page button[type=submit]');
                cy.get('[data-test=account-restore-error]').should(
                    'contain.text',
                    `${DEAD_LINK} Sign in: if there is still time, you can keep it.`
                );
            }
        );

        cy.step('two hours pass: the reset link is refused on its page');
        cy.travel(PAST_AN_HOUR_MS);
        cy.get<string>('@resetLink').then((link) => {
            cy.visit(link);
            setPasswordFromLink(RESET_PASSWORD);
        });
        cy.get('[data-test=password-reset-confirm-error]').should(
            'contain.text',
            DEAD_PASSWORD_LINK
        );
        cy.get('[data-test=password-reset-confirm-forgot]').should('be.visible');

        cy.step('the newer link pasted over the dead one works on the same page');
        cy.accountOf('user').then(({ email }) => {
            // Asked behind the page's back: the form stays on screen, as when the mail is read aside.
            cy.env(['apiUrl']).then(({ apiUrl }) => {
                cy.request('POST', `${String(apiUrl)}/account/password/reset`, { email });
            });
            cy.get<string>('@resetLink').then((stale) => {
                cy.emailTo(email, carriesAnotherLink(stale)).then((mail) => {
                    const link = mailedLinkUrl(mail);
                    cy.wrap(link).as('pastedLink');
                    // Only the fragment changes, as a paste in the address bar does.
                    cy.window().then((win) => {
                        win.location.hash = new URL(link).hash;
                    });
                });
            });
        });
        cy.get('[data-test=password-reset-confirm-error]').should('not.exist');
        cy.get('[data-test=password-reset-confirm-forgot]').should('not.exist');
        cy.location('hash').should('eq', '');

        cy.step('a day passes: the verify link is refused too');
        cy.travel(PAST_A_DAY_MS);
        cy.get<string>('@verifyLink').then((link) => {
            followAndConfirm(link, '[data-test=verify-submit]');
        });
        cy.get('[data-test=verify-email-confirm-error]').should(
            'contain.text',
            `${DEAD_LINK} Sign in: if it still needs confirming, you can ask for a new link there. If signing in is refused, use the newest mail asking you to confirm the address or "Forgot password?", or contact us.`
        );

        cy.step('a fresh verify mail works');
        cy.loginAs('unverified');
        cy.get<string>('@verifyLink').then((stale) => {
            cy.get('[data-test=verify-resend]').should('not.be.disabled').click();
            cy.accountOf('unverified').then(({ email }) => {
                cy.emailTo(email, carriesAnotherLink(stale)).then((mail) => {
                    followAndConfirm(mailedLinkUrl(mail), '[data-test=verify-submit]');
                });
            });
        });
        cy.get('#home-page').should('exist');
        cy.get('[data-test=verify-banner]').should('not.exist');
        cy.logout();

        cy.step('a fresh reset mail works, and the new password signs in');
        cy.accountOf('user').then(({ email }) => {
            requestReset(email);
            cy.get<string>('@resetLink').then((stale) => {
                cy.get<string>('@pastedLink').then((pasted) => {
                    cy.emailTo(
                        email,
                        (mail) =>
                            carriesAnotherLink(stale)(mail) && carriesAnotherLink(pasted)(mail)
                    ).then((mail) => {
                        cy.visit(mailedLinkUrl(mail));
                    });
                });
            });
            setPasswordFromLink(RESET_PASSWORD);
            cy.get('#login-page').should('exist');
            signInWith(email, RESET_PASSWORD);
        });
        cy.logout();

        cy.step('an admin invites two people: no password is typed, a setup mail goes out to each');
        cy.loginAs('admin');
        invite(INVITEE_EMAIL, 'invited-person');
        invite(LATE_EMAIL, 'late-person');
        cy.logout();

        cy.step('six days later one of them opens the mail, sets a password and signs in');
        cy.travel(6 * DAY_MS);
        cy.emailTo(INVITEE_EMAIL).then((mail) => {
            expectMailTemplate(mail, 'account.setup-request');
            cy.visit(mailedLinkUrl(mail));
        });
        setPasswordFromLink(INVITEE_PASSWORD, true);
        cy.get('#login-page').should('exist');
        signInWith(INVITEE_EMAIL, INVITEE_PASSWORD);
        cy.logout();

        cy.step(
            'after eight days the other invite is dead, and the page offers "Forgot password?"'
        );
        cy.travel(2 * DAY_MS);
        cy.emailTo(LATE_EMAIL, (mail) => mail.template === 'account.setup-request').then((mail) => {
            cy.visit(mailedLinkUrl(mail));
        });
        setPasswordFromLink(INVITEE_PASSWORD, true);
        cy.get('[data-test=password-reset-confirm-error]').should(
            'contain.text',
            DEAD_PASSWORD_LINK
        );
        cy.get('[data-test=password-reset-confirm-forgot]').click();
        cy.get('#password-reset-request-page [type=email]')
            .should('not.be.disabled')
            .type(LATE_EMAIL);
        cy.get('#password-reset-request-page button[type=submit]').click();

        cy.step('the reset link asks for the Terms once, then sets the password');
        cy.emailTo(LATE_EMAIL, (mail) => mail.template === 'account.reset-request').then((mail) => {
            cy.visit(mailedLinkUrl(mail));
        });
        setPasswordFromLink(INVITEE_PASSWORD);
        cy.get('[data-test=password-reset-terms-accepted] input[type=checkbox]').check();
        cy.get('#password-reset-confirm-page button[type=submit]').click();
        cy.get('#login-page').should('exist');
        signInWith(LATE_EMAIL, INVITEE_PASSWORD);
    });
});
