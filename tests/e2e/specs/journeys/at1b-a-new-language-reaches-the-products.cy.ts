// requires-module: locales, products
/**
 * @module
 * AT1b · A new language reaches the products. The shop half of AT1: an editor registers German
 * and switches it on, then sees that the default language is the product itself, never a
 * translation. A product's German text, drafted while German was off, is read by an editor's
 * preview and kept from a guest, and shows on the product page once German is back on.
 *
 * The editor holds every `locales.any.*` key (`shared/rules/authorization-roles.yaml`), so this is
 * their story, not the admin's.
 */

import { loginDevice, requestAsDevice } from '../../../support/e2e/harness';

/** The language this story launches: a tag the seed does not know and the app ships no file for. */
const TAG = 'de';

describe('AT1b · A new language reaches the products', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('drafts product text while the language is off, and serves it once it is on', () => {
        cy.step('the editor registers German, switched on');
        cy.loginAs('editor');
        cy.apiAs('editor', 'POST', '/locales', {
            tag: TAG,
            name: 'German',
            nativeName: 'Deutsch',
            active: true
        });

        cy.step('with German on, the default language is the product itself, never a translation');
        const originalTitle = `AT1b product ${String(Date.now())}`;
        cy.createProduct({ title: originalTitle }).then((product) => {
            cy.visit(`/en/locales/translations/product/${product.id}`);
            // The translations screen offers no tab for the default language.
            cy.get('#entity-translations-page').should('exist');
            cy.get('[data-test=translation-tab-en]').should('not.exist');
            loginDevice('editor').then((device) => {
                requestAsDevice(device, 'PATCH', `/locales/translations/product/${product.id}`, {
                    en: { fields: { title: 'Replaced' }, origin: 'human' }
                })
                    .its('status')
                    .should('equal', 422);
            });
            cy.apiAs<{ title: string }>('editor', 'GET', `/products/${product.id}`)
                .its('title')
                .should('equal', originalTitle);

            cy.step('with German switched off, an editor can still draft German text');
            cy.visit('/en/locales');
            cy.get(`[data-language=${TAG}] [data-test=row-deactivate]`).click();
            cy.get(`[data-language=${TAG}] [data-test=row-activate]`).should('exist');
            // A draft: the write is taken, and the public reads leave an inactive language out.
            loginDevice('editor').then((device) => {
                requestAsDevice(device, 'PATCH', `/locales/translations/product/${product.id}`, {
                    [TAG]: { fields: { title: 'Hundekorb 2' }, origin: 'human' }
                })
                    .its('status')
                    .should('equal', 200);
            });
            // The editor previews the draft: the switcher marks it, and the page reads the German title.
            cy.visit('/en');
            cy.get('[data-test=language-switcher]').first().click();
            cy.get(`[data-test=language-draft-${TAG}]`).should('exist');
            cy.visit(`/${TAG}/products/${product.id}`);
            cy.contains('Hundekorb 2').should('exist');
            // A guest asking for the draft language gets the fallback text, labelled as English.
            cy.env(['apiUrl'])
                .then(({ apiUrl }) =>
                    cy.task<{
                        body: { title: string };
                        headers: Record<string, string>;
                    }>('guestApi', {
                        apiUrl: String(apiUrl),
                        path: `/products/${product.id}`,
                        headers: { 'Accept-Language': TAG }
                    })
                )
                .then((response) => {
                    expect(response.body.title).not.to.equal('Hundekorb 2');
                    expect(response.headers['content-language']).to.equal('en');
                });
            cy.visit('/en/locales');
            // Switched back on, so the product page below is served in it.
            cy.get(`[data-language=${TAG}] [data-test=row-activate]`).click();
            cy.get(`[data-language=${TAG}] [data-test=row-deactivate]`).should('exist');

            /**
             * The language has rows and no deployed file, and it is served all the same: one
             * language per request, so the product text drafted above reaches the page now.
             */
            cy.step('with German back on, the product page reads the German title');
            cy.visit(`/${TAG}/products/${product.id}`);
            cy.contains('Hundekorb 2').should('exist');
        });
    });
});
