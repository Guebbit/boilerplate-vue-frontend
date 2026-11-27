// requires-module: account, cart, inventory, orders
/**
 * @module
 * AT9b · The platform operator in the shop. The shop half of AT9: the operator holds no shop
 * membership, so the inventory and the sales pages turn it back, while it still shops like any
 * customer (a basket, and an order list that is empty).
 */
import { isTurnedBack } from '../../../support/e2e/steps';

describe('AT9b · The platform operator in the shop', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('the operator is turned back from the staff pages and shops like anyone', () => {
        cy.step('the operator signs in, and the inventory turns it back, typed in by hand');
        cy.loginAs('operator');
        isTurnedBack('/en/inventory');

        cy.step('the operator is a customer of the shop: a basket, no orders, no staff list');
        cy.get('[data-test=pinned-Cart]').should('exist');
        cy.intercept('POST', '**/orders/search').as('ordersSearch');
        cy.visit('/en/orders');
        cy.wait('@ordersSearch');
        cy.get('[data-test=list-row]').should('not.exist');
        isTurnedBack('/en/sales/orders');
    });
});
