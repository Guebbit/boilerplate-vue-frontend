/**
 * @module
 * Cypress end-to-end spec driving the real app: the one sign-in this tier has. The key the
 * backend published is typed into the key screen and opens the signed-in shell; a key the backend
 * does not know is dropped at the first request and the visitor is sent back to the screen.
 */

describe('Admin key', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('signs in with the published key, and the signed-in shell shows its menu', () => {
        cy.loginAs('admin');

        cy.get('[data-test=user-menu]').should('exist');
        cy.visit('/en/notes');
        cy.get('#notes-list-page').should('exist');
    });

    it('signs in without the form, as the sweeps do', () => {
        cy.loginAsFast('admin');

        cy.visit('/en/notes');
        cy.get('#notes-list-page').should('exist');
    });

    it('turns a wrong key back to the key screen at the first request', () => {
        cy.visit('/en/login');
        cy.get('[data-test=admin-key-input] input').type('not-the-key');
        cy.get('form').submit();

        cy.visit('/en/notes');
        cy.get('#admin-key-page').should('exist');
        cy.get('[data-test=user-menu]').should('not.exist');
    });

    it('keeps a guest away from the notes it protects', () => {
        cy.visit('/en/notes');

        cy.url().should('include', '/login');
    });

    it('forgets the key once the tab drops it', () => {
        cy.loginAs('admin');
        cy.logout();

        cy.visit('/en/notes');
        cy.url().should('include', '/login');
    });
});
