/**
 * @module
 * Cypress end-to-end spec driving the real app: an old sign-in is asked for the password before a
 * token is made, and staff find a person's token by its visible part and revoke it. The create,
 * use and revoke story of the owner is journey AC27.
 */
import { byTemplate } from '../../../../../scripts/e2e/mail-filters';
import { mailMentions } from '../../../../../scripts/e2e/mail-message';

/** Past the critical window (300 s), inside the access token's own life (600 s). */
const PAST_CRITICAL_MS = 400_000;

/** A `datetime-local` value a week ahead — the create form requires an expiry. */
const weekAhead = (): string => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16);

/** The token the backend's `personal-tokens` scenario gives the customer. */
const SEEDED_NAME = 'My locale script';

/** The slice of the staff list this spec reads. */
interface TokenPage {
    items: { name: string; publicPrefix: string }[];
}

describe('Personal tokens', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('asks an old sign-in for the password before it makes a token', () => {
        cy.skipUnlessDemo();

        cy.loginAs('user');
        cy.travel(PAST_CRITICAL_MS);
        cy.visit('/en/account/personal-tokens/create');
        cy.get('[data-test=personal-token-name] input').type('e2e after the window');
        cy.pickOption('[data-test=personal-token-permissions]', 'Your account: read');
        cy.get('body').type('{esc}');
        cy.get('[data-test=personal-token-expires-at] input').type(weekAhead());
        cy.get('form').submit();

        cy.get('[data-test=reauth-dialog]').should('be.visible');
        cy.accountOf('user').then(({ password }) => {
            cy.get('[data-test=reauth-dialog-password] input').type(password);
        });
        cy.get('[data-test=reauth-dialog-submit]').click();

        cy.get('[data-test=secret-reveal-value]')
            .invoke('text')
            .should((text) => {
                expect(text.trim(), 'a personal token').to.match(/^pat_/);
            });
    });

    it('lets staff find a token by its visible part and revoke it, and the owner is told', () => {
        cy.apiAs<TokenPage>('admin', 'GET', '/personal-tokens?pageSize=100').then((page) => {
            const seeded = page?.items.find((token) => token.name === SEEDED_NAME);
            if (!seeded) throw new Error(`no seeded token named "${SEEDED_NAME}"`);

            cy.loginAs('admin');
            cy.visit('/en/personal-tokens');
            cy.get('[data-test=filter-credential] input').type(`pat_${seeded.publicPrefix}{enter}`);
            cy.location('search').should('include', `credential=pat_${seeded.publicPrefix}`);
            cy.get('[data-test=list-row]').should('have.length', 1);
            cy.contains('[data-test=list-row]', SEEDED_NAME).within(() => {
                cy.get('[data-test=row-revoke]').click();
            });
            cy.get('[data-test=app-dialog-message]').should('contain.text', 'told by email');
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.contains('[data-test=list-row]', SEEDED_NAME).within(() => {
                cy.get('[data-test=personal-token-status]').should(
                    'have.attr',
                    'data-status',
                    'revoked'
                );
                cy.get('[data-test=row-revoke]').should('not.exist');
            });

            cy.accountOf('user').then(({ email }) => {
                cy.emailTo(
                    email,
                    (mail) =>
                        byTemplate('personal-tokens.revoked-by-staff')(mail) &&
                        mailMentions(mail, SEEDED_NAME)
                );
            });
        });
    });
});
