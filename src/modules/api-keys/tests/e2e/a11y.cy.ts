/**
 * @module
 * Cypress a11y sweep route list for the api-keys module, run through the shared `sweepA11y`
 * helper as the admin — the only preset role holding the `ApiKey` rules.
 *
 * Co-located so deleting the module deletes its a11y coverage with it —
 * `tests/cross-cutting/a11y-coverage.spec.ts` asserts every routed module has one of these, so
 * the split cannot quietly lose a domain.
 *
 * There is no detail or edit page — a credential's fields are fixed at mint time — so the only
 * state worth a separate sweep beyond the empty list is the list with an existing row: the
 * empty-table render and the chips/status/actions render are different DOM. The backend's demo
 * scenario seeds a live key, so the empty list is stubbed, and `cy.mintApiKey()` is what gets a
 * row there.
 */
import { sweepA11y } from '../../../../../tests/support/e2e/a11y-sweep';

/**
 * The list, after minting one credential — the row state, with a key the visitor may revoke.
 */
const apiKeysListWithRow = () => cy.mintApiKey().then(() => '/en/api-keys');

sweepA11y(
    'api-keys',
    [
        {
            name: 'list, empty',
            route: () => {
                cy.intercept(
                    { method: 'GET', url: '**/api-keys*', resourceType: 'xhr' },
                    {
                        statusCode: 200,
                        body: {
                            items: [],
                            meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1 },
                            maxExpiresAt: '2099-01-01T00:00:00.000Z'
                        }
                    }
                );
                return cy.wrap('/en/api-keys', { log: false });
            },
            prepare: () => {
                cy.get('.v-data-table-rows-no-data').should('be.visible');
                cy.get('[data-test=list-row]').should('not.exist');
            }
        },
        { name: 'list, with a credential', route: apiKeysListWithRow },
        ['create', '/en/api-keys/create'],
        {
            /**
             * Submitted empty: every field shows its error, and an error message has to be
             * associated with its field (`aria-describedby`) and announced, not only coloured.
             */
            name: 'create, submitted empty',
            route: '/en/api-keys/create',
            prepare: () => {
                cy.get('form button[type=submit]').click();
                cy.get('.v-messages__message').should('be.visible');
            }
        },
        {
            // The one-time secret modal is named by its title (WCAG 4.1.2).
            name: 'create, secret revealed',
            route: '/en/api-keys/create',
            prepare: () => {
                cy.get('[data-test=api-key-name] input').type('a11y key');
                cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(
                    'readAll:Locale{enter}'
                );
                cy.get('[data-test=api-key-expires-at] input').type(
                    new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16)
                );
                cy.get('form').submit();
                cy.get('[data-test=secret-reveal]').should('be.visible');
            }
        }
    ],
    'admin'
);
