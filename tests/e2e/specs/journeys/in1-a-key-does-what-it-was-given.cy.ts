// requires-module: api-keys, webhooks
/**
 * @module
 * IN1 · A key can do exactly what it was given. The admin mints a read-only key in the form, with
 * an expiry; the secret is shown once and never again. The integrator's script reads with it, is
 * refused a write, and is refused everything once the admin revokes it.
 *
 * The key holds `read:WebhookSubscription`: a read a guest cannot make, so "it works" proves the key was
 * recognised, and the write is refused for want of `create:WebhookSubscription`, not for want of a login.
 * (`readAll:Product` would prove less: `GET /products/:id` narrows by `request.caller`, which a key
 * sets, but a published product reads the same for a guest.)
 *
 * The dialog also shows a curl line that tries the key on `GET /locales`. The journey parses it (the
 * key and the path) and sends nothing from the reveal step: a call would mark the key used before the
 * list is asserted unused. After the script's first read the parsed key is sent for real.
 */
import { requestAsGuest, requestWithKey } from '../../../support/e2e/harness';
import { datetimeLocalIn } from '../../../support/e2e/integrator';
import { byTemplate } from '../../../../scripts/e2e/mail-filters';
import { mailMentions } from '../../../../scripts/e2e/mail-message';
import { eventually } from '../../../support/e2e/steps';

/** The one read the key is given. */
const GIVEN = 'read:WebhookSubscription';

/** One day, in milliseconds: how long the key lives. */
const DAY_MS = 24 * 60 * 60 * 1000;

/** A name for the key, unique enough that two runs on one backend never read each other's row. */
const KEY_NAME = `in1-reader-${String(Date.now())}`;

/** The subject of the revoked-keys mail (`<paired-backend>/src/modules/api-keys/locales/en.json`). */
const REVOKED_SUBJECT = 'Your API keys were revoked';

/** A subscription body the key is not allowed to create. */
const A_WRITE = { url: 'https://127.0.0.1:1/in1', eventTypes: ['note.published'] };

describe('IN1 · A key can do exactly what it was given', { tags: '@smoke' }, () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('reads what it was given, is refused the rest, and stops at revoke', () => {
        cy.step('the admin mints a read-only key that expires tomorrow');
        cy.loginAs('admin');
        cy.visit('/en/api-keys/create');
        cy.get('[data-test=api-key-name] input').type(KEY_NAME);
        cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(`${GIVEN}{enter}`);
        cy.get('[data-test=api-key-expires-at] input').type(datetimeLocalIn(DAY_MS));
        cy.get('form').submit();

        cy.step('the secret is shown once');
        cy.get('[data-test=secret-reveal-value]')
            .invoke('text')
            .then((text) => text.trim())
            .then((secret) => {
                expect(secret, 'a secret key').to.match(/^sk_/);
                cy.get('[data-test=api-key-curl]')
                    .invoke('text')
                    .then((text) => text.trim())
                    .then((line) => {
                        const [, bearer, url] = /Bearer (\S+)" (\S+)$/.exec(line) ?? [];
                        expect(bearer, 'the key in the curl line').to.equal(secret);
                        expect(new URL(url ?? '').pathname, 'the call it makes').to.match(
                            /\/locales$/
                        );
                    });
                cy.get('[data-test=secret-reveal-confirm-saved] input').click();
                cy.get('[data-test=secret-reveal-continue]').click();
                cy.url().should('include', '/api-keys').and('not.include', '/create');
                cy.get('#api-keys-list-page').should('exist');
                cy.contains('[data-test=list-row]', KEY_NAME).should('exist');
                cy.get('body').should('not.contain.text', secret);
                cy.reload();
                cy.contains('[data-test=list-row]', KEY_NAME).within(() => {
                    cy.get('[data-test=api-key-status]').should(
                        'have.attr',
                        'data-status',
                        'active'
                    );
                    cy.get('[data-test=api-key-last-used]').should('have.attr', 'data-used', 'no');
                });
                cy.get('body').should('not.contain.text', secret);

                cy.step(
                    'the owner is mailed that a key was made, and the mail never carries the secret'
                );
                cy.accountOf('admin').then(({ email }) => {
                    cy.emailTo(
                        email,
                        (mail) =>
                            byTemplate('api-keys.minted')(mail) && mailMentions(mail, KEY_NAME)
                    ).then((mail) => {
                        expect(mailMentions(mail, secret), 'the secret in the mail').to.equal(
                            false
                        );
                    });
                });

                cy.step('the script reads with it, and a guest cannot');
                requestAsGuest('GET', '/webhooks/subscriptions').should('equal', 401);
                requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                    .its('status')
                    .should('equal', 200);

                cy.step('the key the curl line carries is accepted, and a mistyped one is not');
                requestWithKey(secret, 'GET', '/locales').its('status').should('equal', 200);
                requestWithKey(
                    `${secret.slice(0, -1)}${secret.endsWith('x') ? 'y' : 'x'}`,
                    'GET',
                    '/locales'
                )
                    .its('status')
                    .should('equal', 401);

                cy.step('the same key is refused a write it was not given');
                requestWithKey(secret, 'POST', '/webhooks/subscriptions', A_WRITE)
                    .its('status')
                    .should('equal', 403);

                cy.step('the list now says the key was used');
                eventually(
                    () =>
                        cy.apiAs<{ items: { name: string; lastUsedAt?: string }[] }>(
                            'admin',
                            'GET',
                            '/api-keys'
                        ),
                    (page) =>
                        page?.items.find((key) => key.name === KEY_NAME)?.lastUsedAt !== undefined,
                    'the key marked as used'
                );
                cy.visit('/en/api-keys');
                cy.contains('[data-test=list-row]', KEY_NAME).within(() => {
                    cy.get('[data-test=api-key-last-used]').should('have.attr', 'data-used', 'yes');
                });

                cy.step('the admin revokes it, and the key authenticates nothing');
                cy.contains('[data-test=list-row]', KEY_NAME).within(() => {
                    cy.get('[data-test=row-revoke]').click();
                });
                cy.get('[data-test=app-dialog-confirm]').click();
                cy.contains('[data-test=list-row]', KEY_NAME).within(() => {
                    cy.get('[data-test=api-key-status]').should(
                        'have.attr',
                        'data-status',
                        'revoked'
                    );
                    // A revoked key has nothing left to revoke: the row offers no button.
                    cy.get('[data-test=row-revoke]').should('not.exist');
                });
                requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                    .its('status')
                    .should('equal', 401);
                requestWithKey(secret, 'GET', '/locales').its('status').should('equal', 401);

                cy.step('logging out everywhere revokes the keys the admin minted, and says so');
                const secondName = `in1-second-${String(Date.now())}`;
                cy.mintApiKey({ name: secondName, permissions: [GIVEN] }).then((second) => {
                    requestWithKey(second?.secret ?? '', 'GET', '/webhooks/subscriptions')
                        .its('status')
                        .should('equal', 200);
                    cy.visit('/en/profile');
                    cy.get('[data-test=sessions-logout-everywhere]').click();
                    cy.throughFreshPage(() => {
                        cy.get('[data-test=app-dialog-confirm]').click();
                    });
                    cy.location('pathname').should('equal', '/en');
                    requestWithKey(second?.secret ?? '', 'GET', '/webhooks/subscriptions')
                        .its('status')
                        .should('equal', 401);
                    cy.accountOf('admin').then(({ email }) => {
                        cy.emailTo(
                            email,
                            (mail) =>
                                byTemplate('api-keys.revoked', REVOKED_SUBJECT)(mail) &&
                                mailMentions(mail, secondName)
                        );
                    });
                    cy.loginAs('admin');
                    cy.visit('/en/api-keys');
                    cy.contains('[data-test=list-row]', secondName)
                        .find('[data-test=api-key-status]')
                        .should('have.attr', 'data-status', 'revoked');
                });
            });
    });
});
