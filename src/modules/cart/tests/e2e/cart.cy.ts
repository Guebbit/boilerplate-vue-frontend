/**
 * @module
 * The cart page end to end: viewing, stepping, removing, clearing and checking out.
 */

/**
 * Reads and parses the quantity label of the first cart line.
 *
 * @returns The parsed quantity, asserted to be a positive integer.
 */
const readFirstItemQuantity = () =>
    cy
        .get('[data-test=cart-item]')
        .eq(0)
        .contains(/Quantity:\s*\d+/)
        .invoke('text')
        .then((quantityText) => {
            const quantityMatch = /\d+/.exec(quantityText);
            if (!quantityMatch)
                throw new Error(
                    `Unable to parse cart quantity from: "${quantityText}". Expected format: Quantity: N where N is a positive integer.`
                );
            const quantityValue = Number.parseInt(quantityMatch[0], 10);
            expect(quantityValue).to.be.greaterThan(0);
            return quantityValue;
        });

describe('Cart', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    describe('Empty cart', () => {
        beforeEach(() => {
            cy.loginAs('user');
            cy.visit('/en/cart');
            cy.get('body').then((bodyElement) => {
                if (bodyElement.find('[data-test=cart-clear]').length === 0) {
                    return;
                }

                cy.wrap(bodyElement).find('[data-test=cart-clear]').first().click();
                cy.get('[data-test=app-dialog-confirm]').click();
            });
            cy.contains('Your cart is empty').should('be.visible');
        });

        it('shows the page title and the empty cart message', () => {
            cy.get('#cart-page').should('exist');
            cy.get('h1').should('contain.text', 'My Cart');
            cy.contains('Your cart is empty').should('be.visible');
        });

        it('does not show cart items or summary', () => {
            cy.get('[data-test=cart-item]').should('not.exist');
            cy.get('[data-test=cart-summary]').should('not.exist');
        });

        it('shows a link to browse products', () => {
            cy.contains('Browse products').should('exist');
        });
    });

    describe('Cart with items', () => {
        beforeEach(() => {
            /**
             * The seed leaves the customer's basket empty: two lines, one of them plural, are put
             * in through the API so every case below starts from the same cart.
             */
            cy.subjectId('product.inStock').then((productId) => {
                cy.apiAs('user', 'POST', '/cart/items', { productId, quantity: 2 });
            });
            cy.subjectId('product.rich').then((productId) => {
                cy.apiAs('user', 'POST', '/cart/items', { productId, quantity: 1 });
            });
            cy.loginAs('user');
            cy.visit('/en/cart');
            cy.get('[data-test=cart-item]', { timeout: 10_000 }).should('have.length.at.least', 1);
        });

        it('shows all cart items', () => {
            cy.get('[data-test=cart-item]').should('have.length.at.least', 1);
        });

        it('shows the cart summary with totals', () => {
            cy.get('[data-test=cart-summary]').should('exist');
            cy.get('[data-test=cart-summary]').within(() => {
                cy.contains('Items').should('exist');
                cy.contains('Total').should('exist');
            });
        });

        it('decreases quantity when clicking the minus button', () => {
            readFirstItemQuantity().then((initialQuantity) => {
                if (initialQuantity === 1) {
                    cy.get('[data-test=cart-item]')
                        .eq(0)
                        .find('[data-test=cart-decrease]')
                        .should('be.disabled');
                } else {
                    cy.get('[data-test=cart-item]').eq(0).find('[data-test=cart-decrease]').click();
                    cy.get('[data-test=cart-item]')
                        .eq(0)
                        .contains(`Quantity: ${initialQuantity - 1}`)
                        .should('exist');
                }
            });
        });

        it('increases quantity when clicking the plus button', () => {
            readFirstItemQuantity().then((initialQuantity) => {
                cy.get('[data-test=cart-item]').eq(0).find('[data-test=cart-increase]').click();
                cy.get('[data-test=cart-item]')
                    .eq(0)
                    .contains(`Quantity: ${initialQuantity + 1}`)
                    .should('exist');
            });
        });

        it('removes an item when clicking Remove', () => {
            cy.get('[data-test=cart-item]')
                .its('length')
                .then((initialLength) => {
                    cy.get('[data-test=cart-item]').last().find('[data-test=cart-remove]').click();
                    cy.get('[data-test=cart-item]').should('have.length', initialLength - 1);
                });
        });

        it('clears the entire cart when clicking Clear cart and confirming', () => {
            cy.get('[data-test=cart-clear]').click();
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.contains('Your cart is empty').should('be.visible');
        });

        it('keeps the cart when the Clear cart question is declined', () => {
            cy.get('[data-test=cart-item]')
                .its('length')
                .then((initialLength) => {
                    cy.get('[data-test=cart-clear]').click();
                    cy.get('[data-test=app-dialog-cancel]').click();
                    cy.get('[data-test=app-dialog-confirm]').should('not.exist');
                    cy.get('[data-test=cart-item]').should('have.length', initialLength);
                });
        });

        it('checks out and redirects to the new order', () => {
            /**
             * `pickup` needs no address, so the checkout button enables on the method alone —
             * the cart holds physical goods, which now require one to check out at all.
             */
            cy.get('[data-test=shipping-method-pickup]').click();
            cy.get('[data-test=cart-checkout]').should('not.be.disabled').click();
            cy.url().should('match', /\/orders\/[^/]+$/);
            cy.get('#order-target').should('exist');
        });
    });

    describe('Guest cart', () => {
        it('lets an unauthenticated user keep a cart on /cart, without a redirect to login', () => {
            cy.clearCookies();
            cy.visit('/en/cart');
            cy.get('[data-test=guest-cart]').should('exist');
            cy.url().should('include', '/cart');
            cy.url().should('not.include', '/login');
        });
    });
});
