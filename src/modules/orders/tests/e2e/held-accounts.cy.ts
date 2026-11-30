/**
 * @module
 * The held-accounts journey, as the admin on the live app: pick an account, pause its checkout
 * from the dialog, see it listed as held, then lift the hold and see it go. Nothing seeds a hold,
 * so the journey makes the one it reads, on the seeded non-admin account.
 *
 * The second journey is the shop's own flag: three cancels by the buyer inside the window hold the
 * account with no staff action, support sees it but cannot lift it, and a moderator can.
 */
import { checkoutAs, eventually } from '../../../../../tests/support/e2e/steps';

/** How many cancels by the buyer the shop holds an account at (`NODE_PURCHASE_HOLD_CANCEL_COUNT`): at most this many are made here. */
const CANCELS_THAT_HOLD = 3;

/** One page of the purchase-holds list, as far as this journey reads it. */
interface HoldsPage {
    items: { userId: string; hold?: unknown }[];
}

/**
 * Whether the account is under a hold now, read as staff would from the held-accounts list.
 *
 * @param userId - the buyer
 */
const isHeld = (userId: string): Cypress.Chainable<boolean> =>
    cy
        .apiAs<HoldsPage>('admin', 'GET', '/purchase-holds?held=true&pageSize=100')
        .then((page) => (page?.items ?? []).some((row) => row.userId === userId));

/**
 * Cancels the buyer's own unpaid orders, one at a time, until the shop holds the account. The seed
 * already has cancels in the window, so the count is not assumed: after each cancel it asks the
 * list, and once held it places no checkout (a held account's checkout is refused). The hold is
 * written off the cancel's request, through an event, so each cancel is followed by a wait.
 *
 * @param userId - the buyer
 * @param productId - the product a fresh order is placed on when no unpaid order is open
 * @param cancelsLeft - how many more cancels may be made before the shop should have held them
 */
const cancelUntilHeld = (
    userId: string,
    productId: string,
    cancelsLeft: number
): Cypress.Chainable => {
    return isHeld(userId).then((held) => {
        if (held) return cy.wrap(undefined, { log: false });
        expect(cancelsLeft, 'cancels left before the shop holds the account').to.be.greaterThan(0);

        return cy
            .apiAs<{ items: { id: string; status: string }[] }>(
                'user',
                'GET',
                '/orders?pageSize=100'
            )
            .then((page) => {
                const open = (page?.items ?? []).find(({ status }) => status === 'pending');
                if (open) return cy.apiAs('user', 'POST', `/orders/${open.id}/cancel`, {});
                cy.apiAs('user', 'POST', '/cart/items', { productId, quantity: 1 });
                cy.apiAs('user', 'PUT', '/cart/shipping-method', { shippingMethodId: 'pickup' });
                return checkoutAs<{ id: string }>('user').then((order) =>
                    cy.apiAs('user', 'POST', `/orders/${String(order?.id)}/cancel`, {})
                );
            })
            .then(() => eventually(() => isHeld(userId), Boolean))
            .then(() => cancelUntilHeld(userId, productId, cancelsLeft - 1));
    });
};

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

    it('holds an account after repeated cancels with no staff action, which support sees and a moderator lifts', () => {
        cy.accountInRole('user').then((account) => {
            cy.step(
                'the buyer cancels unpaid orders one at a time until the shop holds the account'
            );
            cy.subjectId('product.inStock').then((productId) =>
                cancelUntilHeld(account.id, productId, CANCELS_THAT_HOLD)
            );

            cy.step('support sees the held account, and is not offered the lift');
            // The admin of `beforeEach` is still signed in, and the login page turns a signed-in visitor away.
            cy.visit('/en');
            cy.logout();
            cy.loginAs('support');
            cy.visit('/en/sales/held-accounts');
            cy.get('[data-test=row-purchase-hold]').should('be.visible');
            cy.get('[data-test=row-lift-hold]').should('not.exist');

            cy.step('a moderator lifts it, and the row goes');
            cy.logout();
            cy.loginAs('moderator');
            cy.visit('/en/sales/held-accounts');
            cy.get('[data-test=row-purchase-hold]').should('be.visible');
            cy.get('[data-test=row-lift-hold]').first().click();
            cy.get('[data-test=row-purchase-hold]').should('not.exist');
        });
    });
});
