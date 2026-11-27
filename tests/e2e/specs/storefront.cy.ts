// requires-module: cart, orders, products
/**
 * The storefront surface the customer release added: facet chips on the listing, stock and
 * add-to-cart on the product page, and the order page's cancel and buy-again. The API enforces
 * its own invariants (public-scope facets, the stock gate, the one order write), so these pin
 * the pages honouring them.
 *
 * The wishlist lives with its module, in `src/modules/wishlist/tests/e2e/wishlist.cy.ts`.
 */
describe('Storefront', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    describe('catalogue facets', () => {
        /*
         * The counts are DERIVED from the public list rather than written down, which is what
         * makes this the scope assertion it is meant to be: a chip saying `pets (4)` where the
         * guest can see two of them is exactly the leak, and the expectation moves with the
         * dataset instead of pinning one backend's catalogue.
         */
        it('renders the chips with public counts and filters by one', () => {
            cy.publicProducts().then((products) => {
                const counts = new Map<string, number>();
                for (const product of products)
                    for (const category of product.categories ?? [])
                        counts.set(category, (counts.get(category) ?? 0) + 1);

                const [category, count] = [...counts].toSorted((a, b) => a[1] - b[1])[0];

                cy.visit('/en/products');
                cy.showEveryFacet('categories');
                cy.get('[data-test=category-chip]')
                    .contains(`${category} (${String(count)})`)
                    .should('exist')
                    .click();
                cy.get('[data-test=product-card]').should('have.length', count);
            });
        });
    });

    describe('product page', () => {
        it('shows the shelf and offers no button for what is sold out', () => {
            cy.loginAs('user');
            cy.subjectId('product.outOfStock').then((id) => {
                cy.visit(`/en/products/${id}`);
            });

            // The chip first: it proves the availability landed, so "no button" is not a page still loading.
            cy.contains('Sold out').should('exist');
            cy.get('[data-test=add-to-cart]').should('not.exist');
        });
    });

    describe('order actions', () => {
        it('cancels a pending order and buying again refills the cart', () => {
            cy.loginAs('user');
            /**
             * The shopper's own unpaid order: cancel and buy-again are the BUYER's, so no one
             * else's order offers them. The shopper's seeded cart already carries lines of its
             * own, so it is emptied through the API first: the reordered line can then only be
             * there because reorder put it there.
             */
            cy.apiAs('user', 'DELETE', '/cart/items');
            let productTitle = '';
            cy.subjectOrder('order.awaitingTransfer').then((order) => {
                productTitle = order.items[0].product.title;
                cy.visit(`/en/orders/${order.id}`);
            });

            cy.get('[data-test=order-cancel]').click();
            // The app's own confirmation, not the browser's: Cypress auto-accepts only the latter.
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.contains('Order cancelled').should('exist');
            // The cancel gate is status-driven: once canceled, the button goes.
            cy.get('[data-test=order-cancel]').should('not.exist');

            cy.get('[data-test=order-reorder]').click();
            cy.get('#cart-page').should('exist');
            /**
             * `productTitle` is set inside the `.then()` above; reading it here, inside another
             * `.then()`, is what makes this see that value rather than the empty string the
             * `let` was declared with — Cypress queues commands, it doesn't await them in place.
             */
            cy.then(() => cy.contains('[data-test=cart-item]', productTitle).should('exist'));
        });
    });
});
