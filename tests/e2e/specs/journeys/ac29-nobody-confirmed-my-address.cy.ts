// requires-module: account, users
/**
 * @module
 * AC29 · Nobody confirmed my address. A new customer ignores the verify mail: the banner warns,
 * reminders arrive on days 3 and 6, the account is locked on day 7, and the link in the last
 * reminder opens it again.
 *
 * Time passes by moving the demo backend's clock and running the job, so this is demo-only.
 */
import { mailedLinkUrl } from '../../../support/e2e/commands';
import { signInWith, signUp } from '../../../support/e2e/steps';

/** One day. */
const DAY_MS = 24 * 60 * 60 * 1000;

/** The account nobody confirms. */
const EMAIL = 'nobody.confirmed@example.com';

/** Its password. */
const PASSWORD = 'Confirm_Me_Later1!';

/**
 * Lets days pass on the backend's clock, then runs the job, as its hourly schedule would.
 *
 * @param days - how many
 */
const daysPass = (days: number): void => {
    cy.travel(days * DAY_MS);
    cy.runJob('reap-unverified-accounts');
};

/**
 * Submits the login form, without waiting to be let in.
 *
 * @param email - the account's address
 * @param password - its password
 */
const tryToSignIn = (email: string, password: string): void => {
    cy.visit('/en/login');
    cy.get('[type=email]').should('not.be.disabled').type(email);
    cy.get('[type=password]').type(password);
    cy.get('form').submit();
};

describe('AC29 · Nobody confirmed my address', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('a new account is warned, reminded twice, locked on day seven, and opened by the mailed link', () => {
        cy.skipUnlessDemo();

        cy.step('a new customer signs up and is told what an unverified account risks');
        signUp(EMAIL, PASSWORD);
        cy.get('[data-test=verify-banner]')
            .should('contain.text', `${EMAIL} is not confirmed`)
            .and('contain.text', 'or the account is locked and then deleted');
        cy.logout();

        cy.step('days 3 and 6 each bring a reminder');
        daysPass(3);
        cy.emailTo(EMAIL, (mail) => mail.template === 'account.unverified-reminder').then(
            (first) => {
                daysPass(3);
                // A second reminder carries a new link; the day 3 one would still match otherwise.
                cy.emailTo(
                    EMAIL,
                    (mail) =>
                        mail.template === 'account.unverified-reminder' &&
                        mail.token !== first.token
                );
            }
        );

        cy.step('day 7: the account is locked, so the password no longer signs in');
        daysPass(1);
        tryToSignIn(EMAIL, PASSWORD);
        cy.get('[data-test=login-error]').should('not.be.empty');
        cy.url().should('include', '/login');

        cy.step('the link in the last reminder opens the account again');
        cy.emailTo(EMAIL, (mail) => mail.template === 'account.unverified-reminder').then(
            (mail) => {
                cy.visit(mailedLinkUrl(mail));
            }
        );
        cy.get('[data-test=verify-submit]').click();
        cy.get('#home-page').should('exist');

        cy.step('signing in works, and the banner is gone');
        signInWith(EMAIL, PASSWORD);
        cy.get('[data-test=user-menu]').should('exist');
        cy.get('[data-test=verify-banner]').should('not.exist');
    });
});
