/**
 * @module
 * End-to-end address book on the profile page, run against the real API in its demo profile so the
 * invariant under test (exactly one default address) is the backend's own.
 *
 * What these specs pin is the page honouring that invariant, not the rule itself — that is the
 * backend's to test.
 */

/**
 * Fills the address dialog's six required inputs and saves. The country field is a
 * `v-autocomplete` (ISO 3166-1 codes, ~249 of them) — typed into to filter down to "Italy"
 * rather than scrolled, since the full list is not all rendered at once.
 */
const fillAddress = (label: string, street: string) => {
    cy.get('[data-test=address-dialog]').within(() => {
        cy.get('input').eq(0).should('not.be.disabled').clear();
        cy.get('input').eq(0).should('not.be.disabled').type(label);
        cy.get('input').eq(1).should('not.be.disabled').clear();
        cy.get('input').eq(1).should('not.be.disabled').type('Ada Lovelace');
        cy.get('input').eq(2).should('not.be.disabled').clear();
        cy.get('input').eq(2).should('not.be.disabled').type(street);
        cy.get('input').eq(3).should('not.be.disabled').clear();
        cy.get('input').eq(3).should('not.be.disabled').type('41121');
        cy.get('input').eq(4).should('not.be.disabled').clear();
        cy.get('input').eq(4).should('not.be.disabled').type('Modena');
        cy.get('[data-test=address-country]').click();
        cy.get('[data-test=address-country]').type('Italy');
    });
    cy.get('.v-overlay-container').contains('.v-list-item', 'Italy').click();
    cy.get('[data-test=address-save]').click();
};

describe('Address book', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.get('#profile-page').should('exist');
    });

    it('shows the seeded default and a new entry joins it without stealing the slot', () => {
        /**
         * The dataset seeds ONE saved address — checkout picks it without asking — so the
         * book never starts empty for the demo user.
         */
        cy.get('[data-test=address-item]').should('have.length', 1);
        cy.get('[data-test=address-default]').should('have.length', 1);

        cy.get('[data-test=address-add]').click();
        fillAddress('home', 'Via Roma 1');

        cy.get('[data-test=address-item]').should('have.length', 2);
        cy.get('[data-test=address-default]').should('have.length', 1);
    });

    it('keeps exactly one default across promote and remove', () => {
        cy.get('[data-test=address-add]').click();
        fillAddress('office', 'Via Milano 2');

        // The seeded entry plus the new one, still one default — the seeded one.
        cy.get('[data-test=address-item]').should('have.length', 2);
        cy.get('[data-test=address-default]').should('have.length', 1);

        // Promote the office; the slot moves, it does not duplicate.
        cy.get('[data-test=address-make-default]').click();
        cy.get('[data-test=address-default]').should('have.length', 1);
        cy.contains('[data-test=address-item]', 'office').within(() => {
            cy.get('[data-test=address-default]').should('exist');
        });

        // Remove the default; the survivor is promoted rather than leaving none.
        cy.contains('[data-test=address-item]', 'office')
            .find('[data-test=address-remove]')
            .click();
        // The app's own confirmation, not the browser's: Cypress auto-accepts only the latter.
        cy.get('[data-test=app-dialog-confirm]').click();
        cy.get('[data-test=address-item]').should('have.length', 1);
        cy.get('[data-test=address-default]').should('have.length', 1);
    });
});
