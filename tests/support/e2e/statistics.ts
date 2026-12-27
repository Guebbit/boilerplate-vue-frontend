/**
 * @module
 * Usage statistics switched on by the spec itself. A build with no Umami configured asks nobody for
 * consent, so a spec about the question would find nothing to check there.
 */

/** The tracker script's address: `.invalid` never resolves, so only the stub can answer it. */
const SCRIPT = 'https://umami.invalid/script.js';

/**
 * Configures Umami on every page the running test loads from here on, reloads included, and answers
 * its script with an empty one. Call it before the visit. The answer stays the visitor's to give:
 * the global hook's "denied" cookie still stands until the test clears it.
 */
export const switchStatisticsOn = (): void => {
    cy.intercept('GET', SCRIPT, { headers: { 'content-type': 'text/javascript' }, body: '' });
    cy.on('window:before:load', (contentWindow) => {
        // The app's runtime override (`src/infrastructure/runtime-config.ts`), read at boot.
        const page = contentWindow as Cypress.AUTWindow & {
            __APP_CONFIG?: { API_URL?: string; UMAMI_SRC?: string; UMAMI_WEBSITE_ID?: string };
        };
        // Spread: the global hook has just put the shard's API_URL there.
        page.__APP_CONFIG = {
            ...page.__APP_CONFIG,
            UMAMI_SRC: SCRIPT,
            UMAMI_WEBSITE_ID: '00000000-0000-4000-8000-000000000001'
        };
    });
};
