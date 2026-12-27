// requires-module: account, api-keys, users
/**
 * @module
 * OP32 · People and keys ask a fresh session. Handing out a role, creating an
 * account with a role and minting an API key all ask the administrator for the password once the
 * sign-in is older than five minutes (the critical window), and so does taking a role away (each
 * role door call asks, a repeat or a no-op included). Editing a phone and revoking a key do not.
 * The dialog opens in the middle of the action: a wrong password keeps it up, the right one
 * carries on with the same action once. Cancelled, nothing is done and the next press asks again
 * (walked for a role and for a key). Left before the question arrives, the action is dropped and
 * the person is told.
 *
 * Time passes by moving the demo backend's clock, so this is a demo-only journey. Each jump is
 * past the window and inside the staff idle limit, which the requests between jumps reset.
 */
import { datetimeLocalIn } from '../../../support/e2e/integrator';
import { eventually } from '../../../support/e2e/steps';

/** Past the critical window (300 s), inside the access token's own life (600 s). */
const PAST_CRITICAL_MS = 400_000;

/** One day, in milliseconds: how long the minted key lives. */
const DAY_MS = 24 * 60 * 60 * 1000;

/** The slice of a user this story reads. */
interface UserLike {
    role?: string;
    phone?: string;
}

/**
 * The dialog is up: a wrong password keeps it up, then the administrator's real one closes it.
 */
const wrongThenRight = (): void => {
    cy.get('[data-test=reauth-dialog]').should('be.visible');
    cy.get('[data-test=reauth-dialog-password] input').type('not-the-password');
    cy.get('[data-test=reauth-dialog-submit]').click();
    cy.get('[data-test=reauth-dialog-password] .v-messages__message').should('exist');
    cy.get('[data-test=reauth-dialog]').should('be.visible');
    cy.get('[data-test=reauth-dialog-password] input').clear();
    cy.accountOf('admin').then(({ password }) => {
        cy.get('[data-test=reauth-dialog-password] input').type(password);
    });
    cy.get('[data-test=reauth-dialog-submit]').click();
    cy.get('[data-test=reauth-dialog]').should('not.exist');
};

/**
 * The dialog is up and is closed with "Cancel".
 */
const cancelTheQuestion = (): void => {
    cy.get('[data-test=reauth-dialog]').should('be.visible');
    cy.get('[data-test=reauth-dialog-cancel]').click();
    cy.get('[data-test=reauth-dialog]').should('not.exist');
};

/**
 * From a person's page: opens the access dialog, picks a role option by its label and confirms.
 *
 * @param label - the option's visible label
 */
const askForRole = (label: string | RegExp): void => {
    cy.get('[data-test=user-manage-access]').click();
    cy.pickOption('[data-test=user-access-role]', label);
    cy.get('[data-test=user-access-continue]').click();
    cy.get('[data-test=user-access-confirm]').click();
};

/**
 * Opens a person's page and {@link askForRole}.
 *
 * @param userId - whose role
 * @param label - the option's visible label
 */
const pickRole = (userId: string, label: string | RegExp): void => {
    cy.visit(`/en/users/${userId}`);
    askForRole(label);
};

describe('OP32 · People and keys ask a fresh session', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('a role grant or removal, an account with a role and a key each ask; a phone and a revoke do not', () => {
        cy.skipUnlessDemo();

        cy.accountInRole('unverified').then(({ id: targetId }) => {
            cy.step('the administrator signs in, and the sign-in grows stale');
            cy.loginAs('admin');
            cy.travel(PAST_CRITICAL_MS);

            cy.step('granting a role asks; cancelled, the person stays a customer');
            pickRole(targetId, 'manager');
            cancelTheQuestion();
            cy.apiAs<UserLike>('admin', 'GET', `/users/${targetId}`).should((user) => {
                expect(user, 'the account').to.be.an('object');
                expect(user?.role).to.equal(undefined);
            });

            cy.step('pressed again it asks again; the right password grants the role once');
            askForRole('manager');
            wrongThenRight();
            eventually(
                () => cy.apiAs<UserLike>('admin', 'GET', `/users/${targetId}`),
                (user) => user?.role === 'manager',
                'the manager role granted'
            );

            cy.step('editing the same person’s phone never asks');
            cy.travel(PAST_CRITICAL_MS);
            cy.visit(`/en/users/${targetId}/edit`);
            cy.get('[data-test=user-edit-phone] input').should('exist');
            cy.get('[data-test=user-edit-phone] input').clear();
            cy.get('[data-test=user-edit-phone] input').type('+39 02 0000 1111');
            cy.get('#user-edit-page form').submit();
            // The server has answered before the dialog is looked for.
            cy.contains('User updated successfully').should('exist');
            cy.get('[data-test=reauth-dialog]').should('not.exist');
            cy.apiAs<UserLike>('admin', 'GET', `/users/${targetId}`).should((user) => {
                expect(user?.phone).to.equal('+39 02 0000 1111');
            });

            /**
             * No jump of its own: the phone edit above never asked, so the password given for the
             * grant is still 400 s old here, past the critical window.
             */
            cy.step('taking the role away asks too, and the person is a customer again');
            pickRole(targetId, 'No staff role');
            wrongThenRight();
            eventually(
                () => cy.apiAs<UserLike>('admin', 'GET', `/users/${targetId}`),
                (user) => Boolean(user) && user?.role === undefined,
                'the role taken away'
            );

            cy.step('creating an account with a role asks');
            cy.travel(PAST_CRITICAL_MS);
            cy.visit('/en/users/create');
            cy.get('[data-test=user-email] input').type('op32-staff@example.test');
            cy.get('[data-test=user-username] input').type('op32staff');
            cy.pickOption('[data-test=user-role]', 'manager');
            cy.get('#user-create-page form').submit();
            wrongThenRight();
            cy.location('pathname').should('match', /\/en\/users\/[\da-f]{24}$/);

            cy.step('leaving before the question arrives drops the step, and says so');
            cy.travel(PAST_CRITICAL_MS);
            // Reached from the list, so that Back stays inside the app.
            cy.visit('/en/api-keys');
            cy.get('a[href="/en/api-keys/create"]').click();
            cy.get('[data-test=api-key-name] input').type('op32-left');
            cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(
                'read:WebhookSubscription{enter}'
            );
            cy.get('[data-test=api-key-expires-at] input').type(datetimeLocalIn(DAY_MS));
            // The refusal that raises the question is held until the person is elsewhere.
            cy.intercept({ method: 'POST', url: '**/api-keys', times: 1 }, (request) => {
                request.on('response', (response) => {
                    response.setDelay(3000);
                });
            }).as('mint');
            cy.get('form').submit();
            // A loader covers the page while the write travels: Back is the way out.
            cy.go('back');
            // The half-typed form asks before it is left.
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.location('pathname').should('eq', '/en/api-keys');
            cy.wait('@mint');
            cy.contains('You left the page before confirming it was you').should('exist');
            cy.get('[data-test=reauth-dialog]').should('not.exist');
            cy.apiAs<{ items: { name: string }[] }>('admin', 'GET', '/api-keys').should((page) => {
                expect(page?.items.map((key) => key.name)).to.not.include('op32-left');
            });

            /**
             * No jump of its own: leaving gave no password, so the last one is still past the
             * window. A further jump would age the staff session past its idle limit.
             */
            cy.step(
                'minting a key asks; cancelled, the form keeps what was typed and no key is made'
            );
            cy.visit('/en/api-keys/create');
            cy.get('[data-test=api-key-name] input').type('op32-reader');
            cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(
                'read:WebhookSubscription{enter}'
            );
            cy.get('[data-test=api-key-expires-at] input').type(datetimeLocalIn(DAY_MS));
            cy.get('form').submit();
            cancelTheQuestion();
            cy.get('[data-test=api-key-name] input').should('have.value', 'op32-reader');
            cy.get('[data-test=api-key-permissions]').should(
                'contain.text',
                'read:WebhookSubscription'
            );
            cy.apiAs<{ items: { name: string }[] }>('admin', 'GET', '/api-keys').should((page) => {
                expect(page?.items.map((key) => key.name)).to.not.include('op32-reader');
            });

            cy.step('pressed again it asks again, and the secret is shown once after the password');
            cy.get('form').submit();
            wrongThenRight();
            cy.get('[data-test=secret-reveal-value]')
                .invoke('text')
                .then((text) => {
                    expect(text.trim(), 'a secret key').to.match(/^sk_/);
                });
            cy.get('[data-test=secret-reveal-confirm-saved] input').click();
            cy.get('[data-test=secret-reveal-continue]').click();

            cy.step('revoking a key never asks, however old the sign-in');
            cy.travel(PAST_CRITICAL_MS);
            cy.visit('/en/api-keys');
            cy.contains('[data-test=list-row]', 'op32-reader').within(() => {
                cy.get('[data-test=row-revoke]').click();
            });
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.get('[data-test=reauth-dialog]').should('not.exist');
            cy.contains('[data-test=list-row]', 'op32-reader').within(() => {
                cy.get('[data-test=api-key-status]').should('have.attr', 'data-status', 'revoked');
            });
        });
    });
});
