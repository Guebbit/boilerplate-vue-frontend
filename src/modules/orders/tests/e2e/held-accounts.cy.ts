/**
 * @module
 * The held-accounts journey, as the admin on the live app: pick an account, pause its checkout
 * from the dialog, see it listed as held, then lift the hold and see it go. Nothing seeds a hold,
 * so the journey makes the one it reads, on the seeded non-admin account.
 */

describe('held accounts', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.loginAs('admin');
    });

    it('pauses an account’s checkout from the picker and lifts it again from the list', () => {
        cy.accountInRole('user').then((account) => {
            cy.visit('/en/sales/held-accounts');

            // Vuetify's autocomplete: type the address, then pick the option the server's search found.
            cy.get('[data-test=held-account-picker] input').type(account.email);
            cy.contains('.v-list-item', account.email).click();
            cy.get('[data-test=held-place]').click();
            cy.get('[data-test=user-purchase-hold-dialog]').should('be.visible');
            cy.get('[data-test=user-purchase-hold-confirm]').click();

            cy.get('[data-test=row-purchase-hold]').should('be.visible');
            cy.get('[data-test=row-lift-hold]').first().click();
            cy.get('[data-test=row-purchase-hold]').should('not.exist');
        });
    });
});
