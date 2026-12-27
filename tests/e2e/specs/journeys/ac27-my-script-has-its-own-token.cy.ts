// requires-module: account, locales, personal-tokens
/**
 * @module
 * AC27 · My own script gets its own token. The customer makes a read-only token in the form, sees
 * its secret once, and is mailed that it was made, with a link to their tokens. Their script reads
 * the profile with it, is refused a write and the token list, and is refused everything once the
 * customer revokes it.
 *
 * The token holds `read:Account`: a read a guest cannot make, so "it works" proves the token was
 * recognised, and the write is refused for want of `write:Account`, not for want of a login.
 */
import { requestWithKey } from '../../../support/e2e/harness';
import { datetimeLocalIn } from '../../../support/e2e/integrator';
import { mailedLinkUrl } from '../../../support/e2e/commands';
import { byTemplate } from '../../../../scripts/e2e/mail-filters';
import { mailMentions } from '../../../../scripts/e2e/mail-message';
import { eventually } from '../../../support/e2e/steps';

/** One day, in milliseconds: how long the token lives. */
const DAY_MS = 24 * 60 * 60 * 1000;

/** A name for the token, unique enough that two runs on one backend never read each other's row. */
const TOKEN_NAME = `ac27-script-${String(Date.now())}`;

describe('AC27 · My own script gets its own token', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('reads what it was given, is refused the rest, and stops at revoke', () => {
        cy.step('the customer makes a read-only token that expires tomorrow');
        cy.loginAs('user');
        cy.visit('/en/account/personal-tokens/create');
        cy.get('[data-test=personal-token-name] input').type(TOKEN_NAME);
        cy.pickOption('[data-test=personal-token-permissions]', 'Your account: read');
        cy.get('body').type('{esc}');
        cy.get('[data-test=personal-token-expires-at] input').type(datetimeLocalIn(DAY_MS));
        cy.get('form').submit();

        cy.step('the secret is shown once');
        cy.get('[data-test=secret-reveal-value]')
            .invoke('text')
            .then((text) => text.trim())
            .then((secret) => {
                expect(secret, 'a personal token').to.match(/^pat_/);
                cy.get('[data-test=secret-reveal-confirm-saved] input').click();
                cy.get('[data-test=secret-reveal-continue]').click();
                cy.get('#personal-tokens-list-page').should('exist');
                cy.contains('[data-test=list-row]', TOKEN_NAME).within(() => {
                    cy.get('[data-test=personal-token-last-used]').should(
                        'have.attr',
                        'data-used',
                        'no'
                    );
                });
                cy.get('body').should('not.contain.text', secret);
                cy.reload();
                cy.contains('[data-test=list-row]', TOKEN_NAME).should('exist');
                cy.get('body').should('not.contain.text', secret);

                cy.step('the mail about it never carries the secret, and its link opens the list');
                cy.accountOf('user').then(({ email }) => {
                    cy.emailTo(
                        email,
                        (mail) =>
                            byTemplate('personal-tokens.created')(mail) &&
                            mailMentions(mail, TOKEN_NAME)
                    ).then((mail) => {
                        expect(mailMentions(mail, secret), 'the secret in the mail').to.equal(
                            false
                        );
                        // A live inbox keeps the body's links; the demo outbox a `linkUrl:` line.
                        cy.visit(
                            mail.links?.find((href) => href.includes('/account/personal-tokens')) ??
                                mailedLinkUrl(mail)
                        );
                        cy.location('pathname').should(
                            'match',
                            /\/[a-z]{2}\/account\/personal-tokens$/
                        );
                        cy.contains('[data-test=list-row]', TOKEN_NAME).should('exist');
                    });
                });

                cy.step('the script reads the profile, and nothing it was not given');
                requestWithKey(secret, 'GET', '/account').its('status').should('equal', 200);
                requestWithKey(secret, 'PATCH', '/account', { username: 'ac27-renamed' })
                    .its('status')
                    .should('equal', 403);
                requestWithKey(secret, 'GET', '/account/personal-tokens')
                    .its('status')
                    .should('equal', 401);

                cy.step('the list now says the token was used');
                eventually(
                    () =>
                        cy.apiAs<{ items: { name: string; lastUsedAt?: string }[] }>(
                            'user',
                            'GET',
                            '/account/personal-tokens'
                        ),
                    (page) =>
                        page?.items.find((token) => token.name === TOKEN_NAME)?.lastUsedAt !==
                        undefined,
                    'the token marked as used'
                );
                cy.visit('/en/account/personal-tokens');
                cy.contains('[data-test=list-row]', TOKEN_NAME).within(() => {
                    cy.get('[data-test=personal-token-last-used]').should(
                        'have.attr',
                        'data-used',
                        'yes'
                    );
                });

                cy.step('the customer revokes it, and the token authenticates nothing');
                cy.contains('[data-test=list-row]', TOKEN_NAME).within(() => {
                    cy.get('[data-test=row-revoke]').click();
                });
                cy.get('[data-test=app-dialog-confirm]').click();
                cy.contains('[data-test=list-row]', TOKEN_NAME).within(() => {
                    cy.get('[data-test=personal-token-status]').should(
                        'have.attr',
                        'data-status',
                        'revoked'
                    );
                    cy.get('[data-test=row-revoke]').should('not.exist');
                });
                requestWithKey(secret, 'GET', '/account').its('status').should('equal', 401);
            });
    });
});
