// requires-module: account, notes
/**
 * @module
 * FR25 · The next person starts empty. An administrator reads a searched notes list, then another
 * person takes over the same tab: neither the rows nor the search may be what the next person is
 * served from memory, and the list asks the server again. Then a logout in another tab: a private
 * page leaves for sign-in, with a notice, and no row of the person who left is left on screen; a
 * public page is loaded afresh where it is. Last, a guest who loads that page directly reads the
 * notice in their language.
 *
 * The administrator sees every note; `support` holds `NoteAuthoring` and owns none of the seeded
 * ones, so any seeded row on the screen of the second person is a leak.
 */
import { otherTab } from '../../../support/e2e/harness';

/** The seeded note only the administrator owns. */
const ADMIN_ROW = 'Welcome to the notes module';

describe('FR25 · The next person starts empty', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('serves the next person no row of the administrator, and asks the server again', () => {
        cy.step('the administrator reads the list');
        cy.loginAs('admin');
        cy.visit('/en/notes?text=Welcome');
        cy.contains('[data-test=list-row]', ADMIN_ROW).should('exist');

        cy.step('another person takes over, in the same tab');
        cy.switchUser('support');

        cy.step('the list opens with its answer held back: nothing of the administrator shows');
        cy.intercept('GET', '**/notes?*', (request) => {
            request.on('response', (response) => {
                response.setDelay(2500);
            });
        }).as('notes');
        cy.navigateViaMenu('admin', '/en/notes');
        // The page itself first: an unrendered page has no rows either.
        cy.get('#notes-list-page').should('exist');
        cy.contains('[data-test=list-row]', ADMIN_ROW).should('not.exist');
        cy.wait('@notes').its('request.url').should('not.include', 'text=');
        // The answer is drawn first: at its arrival the table has no rows yet either way.
        cy.contains('#notes-list-page', 'No data available').should('exist');
        cy.contains('[data-test=list-row]', ADMIN_ROW).should('not.exist');
        cy.contains('Your session has expired').should('not.exist');
    });

    it('sends a private page to sign-in when another tab logs out, with no row left behind', () => {
        cy.step('the administrator is on the list, full');
        cy.loginAs('admin');
        cy.visit('/en/notes');
        cy.contains('[data-test=list-row]', ADMIN_ROW).should('exist');

        cy.step('another tab logs out: this tab leaves for sign-in and says why');
        cy.throughFreshPage(() => {
            otherTab.post({ type: 'logout' });
        });
        cy.url().should('include', '/en/login').and('include', 'continue');
        cy.get('#login-page').should('exist');
        cy.contains('You must be logged to access this page').should('exist');
        cy.contains('[data-test=list-row]', ADMIN_ROW).should('not.exist');
    });

    it('loads a public page afresh where it is when another tab logs out', () => {
        cy.loginAs('admin');
        cy.visit('/en');
        cy.get('[data-test=user-menu]').should('exist');

        cy.throughFreshPage(() => {
            otherTab.post({ type: 'logout' });
        });

        cy.location('pathname').should('equal', '/en');
        cy.get('#home-page').should('exist');
        cy.get('[data-test=user-menu]').should('not.exist');
    });

    for (const [locale, sentence] of [
        ['en', 'You must be logged to access this page'],
        ['it', 'Devi essere loggato per accedere a questa pagina']
    ]) {
        it(`says why in ${locale} when a guest opens a private page directly`, () => {
            cy.visit(`/${locale}/notes`);

            cy.contains('.toast-stack [role=status]', sentence).should('be.visible');
            cy.get('body').should('not.contain.text', 'navigation.');
        });
    }
});
