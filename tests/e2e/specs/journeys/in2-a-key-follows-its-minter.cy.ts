// requires-module: account, api-keys, users, webhooks
/**
 * @module
 * IN2 · A key is only as good as its minter. An account promoted to administrator mints a read key
 * and a script uses it. A moderator is shown no ban control for that administrator and the server
 * refuses the ban; the root administrator bans it through the access dialog. While the minter is
 * banned the key reads nothing, lifting the ban brings it back, and a demoted minter's key floors
 * to the customer rules they hold now.
 *
 * A banned minter's key is refused like a revoked one: 401, and the key list says it is suspended.
 * The story ends with the minter removing their authenticator app: the key dies for good (401,
 * revoked), where a withheld role only gives a 403.
 */
import { requestWithKey, loginDevice, totpCodeFor } from '../../../support/e2e/harness';
import { datetimeLocalIn } from '../../../support/e2e/integrator';
import { enrolAuthenticatorApp, loginToChallenge } from '../../../support/e2e/security-steps';
import { eventually, refusedWith } from '../../../support/e2e/steps';

/** The one read the key is given. */
const GIVEN = 'read:WebhookSubscription';

/** One day, in milliseconds: how long the key lives. */
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Longer than one TOTP step, so the next code is genuinely newer than the last one used (the
 * backend accepts a step once, and only real time makes a newer one).
 */
const ONE_STEP_MS = 31_000;

/** The key's name, as the form takes it and the list shows it. */
const KEY_NAME = 'in2-reader';

/**
 * Asserts the key's status chip on the key list.
 *
 * @param status - `active`, `suspended` or `revoked`
 */
const expectKeyStatus = (status: string): void => {
    cy.visit('/en/api-keys');
    cy.contains('[data-test=list-row]', KEY_NAME)
        .find('[data-test=api-key-status]')
        .should('have.attr', 'data-status', status);
};

/** One audit row, as far as this story reads it. */
interface AuditRowLike {
    action: string;
    actorRole: string;
}

describe('IN2 · A key follows its minter', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('is refused while the minter is banned or demoted, and works again when they are back', () => {
        cy.accountInRole('secondUser').then(({ id: minterId }) => {
            cy.step('a shopper is promoted to administrator and mints a read key');
            cy.apiAs('admin', 'POST', `/users/${minterId}/assign-role`, { role: 'admin' });
            cy.loginAs('secondUser');
            /**
             * A staff role grants nothing until an authenticator app is armed, and a key lends only
             * what its minter holds.
             */
            enrolAuthenticatorApp().then((totpSecret) => {
                cy.visit('/en/api-keys/create');
                cy.get('[data-test=api-key-name] input').type(KEY_NAME);
                cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(
                    `${GIVEN}{enter}`
                );
                cy.get('[data-test=api-key-expires-at] input').type(datetimeLocalIn(DAY_MS));
                cy.get('form').submit();
                cy.get('[data-test=secret-reveal-value]')
                    .invoke('text')
                    .then((text) => text.trim())
                    .then((secret) => {
                        expect(secret, 'a secret key').to.match(/^sk_/);
                        cy.get('[data-test=secret-reveal-confirm-saved] input').click();
                        cy.get('[data-test=secret-reveal-continue]').click();

                        cy.step('the key reads');
                        requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                            .its('status')
                            .should('equal', 200);

                        cy.step(
                            'a moderator is shown no ban control, and the server refuses the ban'
                        );
                        cy.switchUser('moderator');
                        cy.visit(`/en/users/${minterId}`);
                        cy.get('[data-test=user-manage-access]').should('not.exist');
                        loginDevice('moderator').then((device) => {
                            refusedWith(
                                device,
                                'POST',
                                `/users/${minterId}/deactivate`,
                                undefined,
                                403,
                                'ROLE_MANAGEMENT_REQUIRED'
                            );
                        });
                        requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                            .its('status')
                            .should('equal', 200);

                        cy.step('the root administrator bans the minter through the access dialog');
                        cy.switchUser('admin');
                        cy.visit(`/en/users/${minterId}`);
                        cy.intercept('POST', '**/users/*/deactivate').as('ban');
                        cy.get('[data-test=user-manage-access]').click();
                        cy.get('[data-test=user-access-active] input').uncheck({ force: true });
                        cy.get('[data-test=user-access-continue]').click();
                        cy.get('[data-test=user-access-confirm]').click();
                        cy.wait('@ban').its('response.statusCode').should('equal', 200);

                        cy.step(
                            'while banned the key reads nothing, and the list says it is suspended'
                        );
                        requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                            .its('status')
                            .should('equal', 401);
                        expectKeyStatus('suspended');

                        cy.step('lifting the ban brings the key back');
                        cy.apiAs('admin', 'POST', `/users/${minterId}/activate`);
                        requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                            .its('status')
                            .should('equal', 200);
                        expectKeyStatus('active');

                        cy.step(
                            'a demoted minter’s key floors to the customer rules they hold now'
                        );
                        cy.apiAs('admin', 'POST', `/users/${minterId}/revoke-role`);
                        requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                            .its('status')
                            .should('equal', 403);
                        cy.apiAs('admin', 'POST', `/users/${minterId}/assign-role`, {
                            role: 'admin'
                        });
                        requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                            .its('status')
                            .should('equal', 200);

                        cy.step('the ban is on record, written by the administrator');
                        eventually(
                            () =>
                                cy
                                    .apiAs<{ items: AuditRowLike[] }>(
                                        'admin',
                                        'GET',
                                        `/audit?target=${minterId}&pageSize=100`
                                    )
                                    .then((list) => list?.items ?? []),
                            (rows) =>
                                rows.some(
                                    (row) =>
                                        row.action === 'admin.user.banned' &&
                                        row.actorRole === 'admin'
                                )
                        );

                        /**
                         * Last on purpose: removing the authenticator revokes every key of the
                         * minter, and the steps above need this one alive.
                         */
                        cy.step(
                            'the minter removes their authenticator app: the key ends for good'
                        );
                        cy.logout();
                        cy.accountOf('secondUser').then(loginToChallenge);
                        totpCodeFor(totpSecret, 1).then((code) => {
                            cy.get('[data-test=two-factor-challenge-code] input').type(code);
                        });
                        cy.get('[data-test=two-factor-challenge-submit]').click();
                        cy.get('#home-page').should('exist');
                        // eslint-disable-next-line cypress/no-unnecessary-waiting -- the backend accepts a TOTP step once, and only real time makes the next one newer
                        cy.wait(ONE_STEP_MS);
                        cy.visit('/en/profile');
                        cy.get('[data-test=two-factor-remove-totp]').click();
                        cy.get('[data-test=app-dialog-confirm]').click();
                        totpCodeFor(totpSecret, 1).then((code) => {
                            cy.get('[data-test=two-factor-code-prompt-input] input').type(code);
                        });
                        cy.get('[data-test=two-factor-code-prompt-submit]').click();
                        cy.get('[data-test=two-factor-armed]').should('not.exist');

                        // 401, not the 403 a withheld role gives: the key is revoked, not floored.
                        eventually(
                            () => requestWithKey(secret, 'GET', '/webhooks/subscriptions'),
                            (answer) => answer?.status === 401
                        );
                        cy.apiAs<{ items: { name: string; status: string }[] }>(
                            'admin',
                            'GET',
                            '/api-keys'
                        ).then((page) => {
                            expect(
                                page?.items.find((key) => key.name === KEY_NAME)?.status,
                                'the key after the authenticator is gone'
                            ).to.equal('revoked');
                        });
                    });
            });
        });
    });
});
