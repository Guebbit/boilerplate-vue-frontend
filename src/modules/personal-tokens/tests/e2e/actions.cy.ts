/**
 * @module
 * The personal-tokens module's failure rows, run through the shared `actionTable` runner: the
 * create form and a revoke are each answered by a server fault, and must show the alert, keep what
 * was typed or listed, and work again once the stub is gone.
 */
import { actionTable } from '../../../../../tests/support/e2e/action-table';

/** A `datetime-local` value a week ahead — the create form requires an expiry. */
const weekAhead = (): string => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16);

actionTable('personal-tokens', [
    {
        name: 'a failed create keeps the form and its typed values, and a retry succeeds',
        persona: 'user',
        route: '/en/account/personal-tokens/create',
        prepare: () => {
            cy.get('[data-test=personal-token-name] input').type('A token that fails');
            cy.pickOption('[data-test=personal-token-permissions]', 'Your account: read');
            cy.get('body').type('{esc}');
            cy.get('[data-test=personal-token-expires-at] input').type(weekAhead());
        },
        trigger: () => {
            cy.get('form').submit();
        },
        intercept: {
            method: 'POST',
            url: '**/account/personal-tokens',
            operation: '/account/personal-tokens'
        },
        kind: 'form',
        alert: 'personal-token-create-error',
        message: 'The create failed'
    },
    {
        name: 'a failed revoke keeps the token listed and shows the alert, and a retry succeeds',
        persona: 'user',
        route: '/en/account/personal-tokens',
        trigger: () => {
            cy.get('[data-test=row-revoke]').first().click();
            cy.get('[data-test=app-dialog-confirm]').click();
        },
        intercept: {
            method: 'DELETE',
            url: '**/account/personal-tokens/*',
            operation: '/account/personal-tokens/{id}'
        },
        kind: 'row',
        alert: 'personal-tokens-row-action-error',
        message: 'The revoke failed',
        listed: '[data-test=list-row]'
    }
]);
