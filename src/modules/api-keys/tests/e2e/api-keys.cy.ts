/**
 * @module
 * Cypress end-to-end spec driving the real app: list and mint/revoke for the admin-only api-keys
 * module. The a11y sweep is its own spec; this one is the
 * functional coverage of the mint/revoke flow.
 */

/** A value unique enough per run that two specs racing the same backend cannot collide. */
const unique = () => `${Date.now()}-${Math.floor(Math.random() * 1000)}`;

/** A `datetime-local` value a week ahead — the mint form requires an expiry. */
const weekAhead = (): string => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16);

describe('API keys', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.loginAs('admin');
    });

    describe('List', () => {
        beforeEach(() => {
            cy.visit('/en/api-keys');
        });

        it('shows the page title', () => {
            cy.get('#api-keys-list-page').should('exist');
            cy.get('h1').should('contain.text', 'API keys');
        });

        it('offers a create link for the admin', () => {
            cy.contains('a, button', 'New credential').should('exist');
        });
    });

    describe('A key created by someone else', () => {
        it('names its owner, and the admin who revokes it sees it Revoked', () => {
            // Seeded by the backend's api-keys scenario, owned by the demo editor.
            const name = "The editor's content integration";
            cy.visit('/en/api-keys');
            cy.pickOption('[data-test=page-size]', '50');

            cy.contains('[data-test=list-row]', name).within(() => {
                cy.get('[data-test=api-key-owner]').should('have.text', 'editor');
                cy.get('[data-test=row-revoke]').click();
            });
            cy.get('[data-test=app-dialog-message]').should('contain.text', 'are told by email');
            cy.get('[data-test=app-dialog-confirm]').click();

            cy.contains('[data-test=list-row]', name).within(() => {
                cy.get('[data-test=api-key-status]').should('have.attr', 'data-status', 'revoked');
            });
        });
    });

    describe('Mint and revoke', () => {
        it('mints a credential through the real form, reveals the secret once, then revokes it', () => {
            const name = `e2e-key-${unique()}`;

            cy.visit('/en/api-keys/create');
            cy.get('[data-test=api-key-name] input').type(name);
            cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(
                'readAll:Locale{enter}'
            );
            cy.get('[data-test=api-key-expires-at] input').type(weekAhead());
            cy.get('form').submit();

            // The secret is shown exactly once, in a modal — never again after "Done".
            cy.get('[data-test=secret-reveal]').should('be.visible');
            cy.get('[data-test=secret-reveal-value]').invoke('text').should('match', /\S+/);
            // The dialog also carries a curl line that holds this very secret, and nothing else
            // shows it once the dialog is gone.
            cy.get('[data-test=secret-reveal-value]')
                .invoke('text')
                .then((text) => text.trim())
                .then((secret) => {
                    cy.get('[data-test=api-key-curl]').should('contain.text', secret);
                    cy.wrap(secret).as('shownSecret');
                });
            cy.get('[data-test=secret-reveal-confirm-saved] input').click();
            cy.get('[data-test=secret-reveal-continue]').click();

            cy.url().should('include', '/api-keys').and('not.include', '/create');
            cy.contains('Credential minted').should('exist');
            cy.get('[data-test=api-key-curl]').should('not.exist');
            cy.get<string>('@shownSecret').then((secret) => {
                cy.reload();
                cy.get('body').should('not.contain.text', secret);
                cy.get('[data-test=api-key-curl]').should('not.exist');
            });

            /**
             * A large page size, since this list has no search of its own — the newly minted
             * credential has to be somewhere on the one page this fetches.
             */
            cy.pickOption('[data-test=page-size]', '50');
            cy.contains('[data-test=list-row]', name).within(() => {
                cy.get('[data-test=row-revoke]').should('not.be.disabled').click();
            });
            // The question says what a revoke leaves running. The audit link is `observability`'s,
            // which this module's own build may not have, so it is not asserted here.
            cy.get('[data-test=app-dialog-message]').should('contain.text', 'keeps running');
            cy.get('[data-test=app-dialog-confirm]').click();

            cy.contains('[data-test=list-row]', name).within(() => {
                // A revoked credential has nothing left to revoke: the row offers no button.
                cy.get('[data-test=row-revoke]').should('not.exist');
            });
        });
    });
});
