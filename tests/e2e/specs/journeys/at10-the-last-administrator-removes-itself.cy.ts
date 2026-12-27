// requires-module: account, api-keys, users
/**
 * @module
 * AT10 · The last administrator removes itself. The tenant's one administrator switches its own
 * account off through "manage access", warned once, and nothing stops it: there is no guard and
 * no repair command, by decision (a locked-out tenant is fixed in the database by a technician).
 * This story pins the lock-out and only that. The session ends at once, the login is refused, the
 * admin-only pages are shut to everyone who is left, and the moderator, the staff role tried here,
 * may not hand the administrator role out again (only a holder of `assign:Role` hands roles out). Nor may it
 * switch the account back on: only a role manager changes an account that holds a role, so there is
 * no repair through the app, and none is offered.
 */
import { loginDevice, requestAsDevice } from '../../../support/e2e/harness';
import { isTurnedBack } from '../../../support/e2e/steps';

describe('AT10 · The last administrator removes itself', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('the administrator switches itself off, is signed out and refused, and a moderator cannot restore the role', () => {
        cy.step('the administrator opens its own page and starts to switch itself off');
        cy.accountInRole('admin').then(({ id: adminId }) => {
            cy.loginAs('admin');
            cy.visit(`/en/users/${adminId}`);
            cy.intercept({ method: 'POST', url: /\/users\/[^/]+\/deactivate$/ }).as('saveAccess');
            cy.get('[data-test=user-manage-access]').click();
            cy.get('[data-test=user-access-active] input').uncheck({ force: true });
            cy.get('[data-test=user-access-continue]').click();

            cy.step('it is warned that it is about to lock itself out, and confirms anyway');
            cy.get('[data-test=user-access-self-warning]').should('exist');
            cy.get('[data-test=user-access-confirm]').click();
            cy.wait('@saveAccess').its('response.statusCode').should('equal', 200);

            cy.step('the next page it opens does not let it in: it is back at the login');
            cy.visit('/en/users');
            cy.get('#login-page').should('exist');

            cy.step('the login is refused with its own password');
            cy.accountOf('admin').then(({ email, password }) => {
                cy.get('[type=email]').should('not.be.disabled').type(email);
                cy.get('[type=password]').should('not.be.disabled').type(password);
                cy.get('form').submit();
            });
            cy.get('[data-test=login-error]').should('exist');
            cy.url().should('include', '/login');

            cy.step('the moderator is left, and the administrator-only pages are shut to it');
            cy.loginAs('moderator');
            isTurnedBack('/en/api-keys');

            cy.step('and it cannot hand the administrator role out again');
            cy.accountInRole('user').then(({ id: customerId }) => {
                loginDevice('moderator').then((device) => {
                    requestAsDevice(device, 'POST', `/users/${customerId}/assign-role`, {
                        role: 'admin'
                    })
                        .its('status')
                        .should('equal', 403);
                });
                cy.apiAs<{ role: string }>('moderator', 'GET', `/users/${customerId}`).then(
                    (customer) => {
                        expect(customer?.role).to.equal(undefined);
                    }
                );
            });

            cy.step('nor can it switch the administrator back on: there is no repair in the app');
            cy.visit(`/en/users/${adminId}`);
            // The buttons hang on the loaded record: looked for earlier, they are never there.
            cy.get('[data-test=user-verified]').should('exist');
            cy.get('[data-test=user-go-to-edit]').should('not.exist');
            cy.get('[data-test=user-manage-access]').should('not.exist');
            loginDevice('moderator').then((device) => {
                requestAsDevice(device, 'POST', `/users/${adminId}/activate`)
                    .its('status')
                    .should('equal', 403);
            });
            cy.apiAs<{ active: boolean }>('moderator', 'GET', `/users/${adminId}`).then(
                (administrator) => {
                    expect(administrator?.active).to.equal(false);
                }
            );
        });
    });
});
