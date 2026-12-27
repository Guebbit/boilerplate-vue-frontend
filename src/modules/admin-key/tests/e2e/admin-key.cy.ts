/**
 * @module
 * Cypress end-to-end spec driving the real app: the one sign-in this tier has. The key the
 * backend published is typed into the key screen and opens the signed-in shell; a key the backend
 * does not know is refused on the key screen itself, and nothing is kept.
 */
/** Signs out the way a person does: the account menu, then "Logout". */
const signOut = () => {
    cy.get('[data-test=user-menu]').click();
    cy.get('[data-test=logout]').click();
};

describe('Admin key', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('signs in with the published key, and the signed-in shell shows its menu', () => {
        cy.loginAs('admin');

        cy.get('[data-test=user-menu]').should('exist');
        cy.visit('/en/notes');
        cy.get('#notes-list-page').should('exist');
    });

    it('signs in without the form, as the sweeps do', () => {
        cy.loginAsFast('admin');

        cy.visit('/en/notes');
        cy.get('#notes-list-page').should('exist');
    });

    it('refuses a wrong key on the key screen, and keeps nothing', () => {
        cy.visit('/en/login');
        cy.get('[data-test=admin-key-input] input').type('not-the-key');
        // The button itself: submitting the form would not notice it gone or disabled.
        cy.get('form button[type=submit]').click();

        cy.get('[data-test=admin-key-error]').should('contain.text', 'That key is not right');
        cy.get('[data-test=admin-key-input] input').should('have.value', 'not-the-key');
        cy.get('[data-test=admin-key-input] input').should('be.focused');
        cy.get('#admin-key-page').should('exist');
        cy.get('[data-test=user-menu]').should('not.exist');
        cy.window().then((win) =>
            expect(win.sessionStorage.getItem('app:admin-key')).to.equal(null)
        );
    });

    it('keeps a guest away from the notes it protects, and returns them there after the key', () => {
        cy.visit('/en/notes');

        cy.url().should('include', '/login');
        cy.adminKeyOf('admin').then((key) =>
            cy.get('[data-test=admin-key-input] input').type(key, { log: false })
        );
        // Enter, the other way a person sends this form.
        cy.get('[data-test=admin-key-input] input').type('{enter}');

        cy.url().should('include', '/en/notes');
        cy.get('#notes-list-page').should('exist');
    });

    it('keeps the name only of a whole key in the link, on the key screen, after it and on Back', () => {
        const name = 'sk_a1b2c3d4';
        cy.visit('/en');
        cy.get('#home-page').should('exist');
        cy.visit(`/en/notes?text=${name}_${'x'.repeat(43)}`);

        cy.location('pathname').should('equal', '/en/login');
        cy.location('search').should('equal', `?continue=/en/notes?text=${name}`);
        cy.adminKeyOf('admin').then((key) =>
            cy.get('[data-test=admin-key-input] input').type(key, { log: false })
        );
        cy.get('form').submit();

        cy.get('#notes-list-page').should('exist');
        cy.location('search').should('equal', `?text=${name}`);
        cy.go('back');
        cy.location('pathname').should('not.equal', '/en/notes');
        cy.location('href').should('not.include', name + '_');
    });

    for (const [locale, sentence] of [
        ['en', 'You must be logged to access this page'],
        ['it', 'Devi essere loggato per accedere a questa pagina']
    ]) {
        it(`says why in ${locale} when a guest opens a protected page directly`, () => {
            cy.visit(`/${locale}/notes`);

            cy.contains('.toast-stack [role=status]', sentence).should('be.visible');
            cy.get('body').should('not.contain.text', 'navigation.');
        });
    }

    it('signs out from the account menu, forgets the key and opens the key screen', () => {
        cy.loginAs('admin');

        cy.throughFreshPage(signOut);

        cy.url().should('include', '/en/login');
        cy.window().then((win) =>
            expect(win.sessionStorage.getItem('app:admin-key')).to.equal(null)
        );
        cy.get('[data-test=user-menu]').should('not.exist');
        // A call the page load cuts short must not be told as a failure: errors are carried over.
        cy.get('body').should('not.contain.text', 'Could not reach the server');
    });

    it('loads afresh when the server refuses the key, says why and keeps the way back', () => {
        cy.loginAs('admin');
        cy.intercept(
            { method: 'GET', url: '**/notes?*', times: 1 },
            {
                statusCode: 401,
                body: { type: 'about:blank', title: 'Unauthorized', status: 401 }
            }
        );

        cy.throughFreshPage(() => {
            cy.navigateViaMenu('admin', '/en/notes');
        });

        cy.url().should('include', '/en/login?continue=/en/notes');
        cy.contains('.toast-stack [role=status]', 'Your session has expired').should('be.visible');
    });

    it('opens the key screen in the same page when the site does not answer', () => {
        cy.loginAs('admin');
        cy.intercept('HEAD', '/', { forceNetworkError: true }).as('siteCheck');
        cy.window().then((win) => Object.assign(win, { sameDocument: true }));

        signOut();

        cy.wait('@siteCheck');
        cy.get('#admin-key-page').should('exist');
        cy.url().should('include', '/en/login');
        cy.window().should('have.property', 'sameDocument', true);
    });

    it('loads one page for a sign-out, and none for a guest who moves between pages', () => {
        cy.loginAs('admin');
        const loads: string[] = [];
        // Queued, so the sign-in's own page is not counted: `cy.on` itself takes effect at once.
        cy.then(() => {
            cy.on('window:before:load', () => loads.push('load'));
        });

        cy.throughFreshPage(signOut);
        cy.get('#admin-key-page').should('exist');
        cy.get('footer a').first().click();
        cy.url().should('not.include', '/login');
        cy.wrap(loads).should('have.length', 1);
    });

    it('shows the key screen on Back after a sign-out, never the list', () => {
        cy.loginAs('admin');
        cy.visit('/en/notes');
        cy.get('#notes-list-page').should('exist');
        // Signed out from another page: the one on screen at the sign-out leaves the history.
        cy.navigateTo('/en');
        cy.get('#home-page').should('exist');
        cy.throughFreshPage(signOut);

        cy.throughFreshPage(() => {
            cy.go('back');
        });

        cy.get('#admin-key-page').should('exist');
        cy.get('#notes-list-page').should('not.exist');
    });

    it('forgets the key once the tab drops it', () => {
        cy.loginAs('admin');
        cy.logout();

        cy.visit('/en/notes');
        cy.url().should('include', '/login');
    });
});
