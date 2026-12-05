import 'cypress-axe';
/*
 * `cy.realPress()` and friends: keystrokes through the Chrome DevTools Protocol, so a Tab moves
 * focus the way the visitor's Tab does. Cypress' own `.type('{tab}')` is simulated and does not
 * — which is why `keyboard.cy.ts` could not be written without this.
 */
import 'cypress-real-events';
// Tag filtering: `it('…', { tags: '@smoke' }, …)` — see cypress.config.ts `expose`.
import { register as registerCypressGrep } from '@cypress/grep';
import './scenario';
import './commands';
import './fixtures';
import './journey';
import './touch';
import './design-capture';
import './layout-checks';

registerCypressGrep();

/*
 * Chromium reports "ResizeObserver loop completed with undelivered notifications" through
 * `window.onerror` when a layout settles over two frames, as a Vuetify menu does opening inside a
 * dialog. The platform defines it as harmless (nothing broke), and Cypress would fail the test
 * on it. Returning `false` lets that one message through; every other uncaught error still fails.
 * https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver#observation_errors
 */
Cypress.on('uncaught:exception', (error) => !error.message.includes('ResizeObserver loop'));

beforeEach(() => {
    cy.clearCookies();
    /**
     * A build with Umami configured asks for analytics consent on every first visit, and the
     * banner would shift every page (and every visual baseline). Declining is the neutral answer:
     * no tracker, `Analytics-Consent: false` on every request — what these specs ran under before the banner
     * followed Umami's config. A spec about consent itself clears or overrides the cookie.
     */
    cy.setCookie('analyticsConsent', 'denied');
    cy.clearAllSessionStorage();
});
