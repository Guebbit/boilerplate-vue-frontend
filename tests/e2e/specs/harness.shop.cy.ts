// requires-module: payments, products
/**
 * @module
 * The harness levers that only a shop build has: the signed payment webhook, and the browser
 * cache that `cy.restore` empties between facets reads. They live apart from `harness.cy.ts` so a
 * core build, which has no payments or products, still runs the rest of the harness.
 */
import { postPaymentWebhook } from '../../support/e2e/harness';

/** The one slice of `GET /products/facets` the cache spec reads. */
interface FacetsBody {
    categories: { name: string }[];
}

/** One hour, in milliseconds. */
const HOUR_MS = 3_600_000;

describe('The journey harness, shop levers', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    describe('a payment-provider webhook', () => {
        it('is accepted when signed, and refused when the signature is stale', () => {
            postPaymentWebhook({ id: 'evt-harness-ignored' }).should('equal', 204);

            const anHourAgo = Math.floor(Date.now() / 1000) - HOUR_MS / 1000;
            postPaymentWebhook({ id: 'evt-harness-stale' }, anHourAgo).should('equal', 400);
        });
    });

    describe('cy.restore and the browser cache', () => {
        it('empties the HTTP cache, so a cached facets read is not replayed against new data', () => {
            // Only a real response cache answers `Cache-Control: max-age`; the demo's is off.
            cy.skipUnlessLive();

            const category = `harnesscat${String(Date.now())}`;

            cy.env(['apiUrl']).then(({ apiUrl }) => {
                /** Reads the facets through the page's own fetch, so the browser cache is in play. */
                const facetNames = () =>
                    cy.window().then((win) =>
                        win
                            .fetch(`${String(apiUrl)}/products/facets`)
                            .then((response) => response.json() as Promise<FacetsBody>)
                            .then((body) => body.categories.map(({ name }) => name))
                    );

                cy.step('a product in a new category lands, and a browser read caches the chips');
                cy.apiAs('admin', 'POST', '/products', {
                    price: '1.00',
                    categories: [category],
                    title: category
                });
                facetNames().should('include', category);

                cy.step(
                    'a restore removes the product, and the next read must not replay the chips'
                );
                cy.restore();
                facetNames().should('not.include', category);
            });
        });
    });
});
