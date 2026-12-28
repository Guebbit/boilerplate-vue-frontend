// requires-module: locales
/**
 * @module
 * AT2 · Fix a typo in the dictionary. An editor works the dictionary board, where every language
 * is a column: they fix a Spanish string and the legal notice shows it, clear it and the legal notice
 * falls back to English (Spanish ships no file, so English is the only thing left), complete a
 * new key in all five languages so the "incomplete only" switch drops it, and replace Spanish's
 * dictionary from a file, which removes what the file does not name but leaves the API's own
 * dictionary (another app) alone.
 *
 * Leaving the board mid-edit never loses a typed text: Back saves the cell it was typed in and
 * leaves silently, and asks only about text that failed to save.
 *
 * A cleared cell falls back to the language's own shipped file where it has one (Italian does),
 * and to English only where it does not: Spanish is the language with nothing shipped.
 */

/** The key the typo fix and the clear are made on: the title of the legal notice, a page core ships. */
const HERO_KEY = 'static-pages.legal.title';

/** What the legal notice says in English when Spanish has no override. */
const HERO_ENGLISH = 'Legal notice';

/** The corrected Spanish string. */
const HERO_SPANISH = 'Aviso legal';

/** A key that exists nowhere yet, completed in every language. */
const NEW_KEY = 'e2e.at2.typo';

/** A stored Spanish word two people edit. */
const SHARED_KEY = 'e2e.at2.shared';

/** A key added on the board, whose create's answer is lost. */
const LOST_KEY = 'e2e.at2.lost';

/** Where a colleague writes Spanish words of the frontend, through the API. */
const SPANISH_ENTRIES = '/locales/es/apps/demo-fe/entries';

/** The native names of the five columns the board shows, in the order they are filled. */
const COLUMNS = ['English', 'Español', 'Français', 'Italiano', '日本語'];

/**
 * The board's cell for one key in one language, found by the language's native name, which the
 * element that names the cell carries (`aria-labelledby`).
 *
 * @param key - the dictionary key
 * @param nativeName - the column's language, in its own name
 */
const cellOf = (key: string, nativeName: string): Cypress.Chainable<JQuery> =>
    cy
        .get(`[data-test=dictionary-cell][data-key="${key}"]`)
        .find('input')
        .filter((_, input) =>
            (
                input.ownerDocument.querySelector(
                    `[id="${input.getAttribute('aria-labelledby') ?? ''}"]`
                )?.textContent ?? ''
            ).includes(nativeName)
        );

/**
 * The whole Spanish cell of one key: the field and the sentence under it.
 *
 * @param key - the dictionary key
 */
const spanishCellOf = (key: string): Cypress.Chainable<JQuery> =>
    cellOf(key, 'Español').parents('[data-test=dictionary-cell]');

/**
 * Narrows the board to one key, so its row is the only one and on the first page.
 *
 * @param key - the dictionary key
 */
const filterBoardTo = (key: string): void => {
    cy.get('[data-test=dictionary-filter-text] input').clear();
    cy.get('[data-test=dictionary-filter-text] input').type(`${key}{enter}`);
    cy.get(`[data-test=dictionary-cell][data-key="${key}"]`).should('exist');
};

describe('AT2 · Fix a typo in the dictionary', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('edits a cell, clears it back to English, completes a key and replaces a dictionary', () => {
        cy.step('the board opens on the frontend dictionary; Spanish has no legal title yet');
        cy.loginAs('editor');
        cy.visit('/en/locales/dictionary');
        filterBoardTo(HERO_KEY);
        cy.get(`[data-test=dictionary-cell][data-key="${HERO_KEY}"]`)
            .filter('[data-state=missing]')
            .should('have.length.gte', 1);

        cy.step('a typed correction saves on Enter and shows its tick');
        cellOf(HERO_KEY, 'Español').type(`${HERO_SPANISH}{enter}`);
        cy.get('[data-test=dictionary-cell-saved]').should('exist');
        cy.get(`[data-test=dictionary-cell][data-key="${HERO_KEY}"]`)
            .filter('[data-state=entry]')
            .should('have.length', 1);

        cy.step('the legal notice shows the corrected Spanish');
        cy.visit('/es/legal');
        cy.get('h1').should('contain.text', HERO_SPANISH);

        cy.step('clearing the cell asks first, then the legal notice falls back to English');
        cy.visit('/en/locales/dictionary');
        filterBoardTo(HERO_KEY);
        // The icon shows on hover only, hence the force: the press itself is what is under test.
        cellOf(HERO_KEY, 'Español')
            .parents('.v-field')
            .find('.v-field__clearable .v-icon')
            .click({ force: true });
        cy.get('[data-test=app-dialog-confirm]').click();
        cy.get(`[data-test=dictionary-cell][data-key="${HERO_KEY}"]`)
            .filter('[data-state=entry]')
            .should('not.exist');
        cy.visit('/es/legal');
        cy.get('h1').should('contain.text', HERO_ENGLISH);

        cy.step('a new key completed in every language leaves the "incomplete only" view');
        cy.visit('/en/locales/dictionary');
        cy.get('[data-test=dictionary-new-key] input').type(`${NEW_KEY}{enter}`);
        for (const nativeName of COLUMNS) {
            cellOf(NEW_KEY, nativeName).type(`${nativeName} text{enter}`);
            cy.get('[data-test=dictionary-cell-saved]').should('exist');
            cy.get('[data-test=dictionary-cell-saved]').should('not.exist');
        }
        filterBoardTo(NEW_KEY);
        cy.get('[data-test=dictionary-filter-incomplete] input').check({ force: true });
        cy.get(`[data-test=dictionary-cell][data-key="${NEW_KEY}"]`).should('not.exist');
        // Still switched on: a key some language lacks stays listed (Spanish has no legal title).
        filterBoardTo(HERO_KEY);
        cy.get('[data-test=dictionary-filter-incomplete] input').uncheck({ force: true });
        filterBoardTo(NEW_KEY);

        cy.step('a replace import removes what the file omits, from that app only');
        cy.visit('/en/locales');
        cy.get('[data-test=row-entries][href$="/locales/es"]').click();
        cy.pickOption('[data-test=entries-filter-app]', /Frontend/);
        cy.get('[data-test=entries-filter-text] input').type('{enter}');
        cy.get('[data-test=entry-value-field]').should('have.length.gte', 2);
        cy.get('[data-test=entries-import-open]').click();
        cy.get('[data-test=import-file] input[type=file]').selectFile(
            {
                contents: Cypress.Buffer.from(
                    JSON.stringify({ e2e: { at2: { kept: 'Conservado' } } })
                ),
                fileName: 'es.json',
                mimeType: 'application/json'
            },
            { force: true }
        );
        cy.get('[data-test=import-mode] input[value=replace]').check({ force: true });
        cy.get('[data-test=import-submit]').click();
        cy.get('[data-test=app-dialog-confirm]').click();
        cy.get('[data-test=entries-import]').should('not.exist');
        cy.get('[data-test=entry-value-field]').should('have.length', 1);

        cy.step('the API app of the same language is untouched');
        cy.pickOption('[data-test=entries-filter-app]', /API/);
        cy.get('[data-test=entries-filter-text] input').type('{enter}');
        cy.get('[data-test=entry-value-field]').should('have.length', 2);

        cy.step('pasted text that is not JSON is refused before anything is sent');
        cy.get('[data-test=entries-import-open]').click();
        cy.get('[data-test=import-json] textarea').first().type('{{}not json');
        cy.get('[data-test=import-error]').should('be.visible');
        cy.get('[data-test=import-submit]').should('be.disabled');
        cy.get('body').type('{esc}');
        cy.get('[data-test=entries-import]').should('not.exist');

        cy.step('a key that is already on the board is not added twice');
        cy.visit('/en/locales/dictionary');
        cy.get('[data-test=dictionary-new-key] input').type(`${HERO_KEY}{enter}`);
        cy.contains('That key is already on the board.').should('exist');

        cy.step(
            'the API app reads its own files, so its board carries no “files elsewhere” notice'
        );
        cy.pickOption('[data-test=dictionary-filter-app]', /API/);
        cy.get('[data-test=dictionary-cell]').should('have.length.greaterThan', 0);
        cy.get('[data-test=dictionary-no-baseline]').should('not.exist');

        cy.step('a filter that matches nothing says so');
        cy.get('[data-test=dictionary-filter-text] input').type('zzz-no-such-key{enter}');
        cy.get('[data-test=dictionary-empty]').should('contain.text', 'No key matches');
    });
    it('saves a typed cell on Back without asking, and asks only about text that failed to save', () => {
        cy.step('the board is reached from the languages list, so Back stays in the app');
        cy.loginAs('editor');
        cy.visit('/en/locales');
        cy.get('[data-test=dictionary-link]').click();
        filterBoardTo(HERO_KEY);

        cy.step('typed and not left, Back saves the cell and leaves without a question');
        cy.intercept('POST', '**/locales/es/apps/*/entries').as('write');
        cellOf(HERO_KEY, 'Español').type(HERO_SPANISH);
        cy.go('back');
        cy.get('[data-test=app-dialog]').should('not.exist');
        cy.wait('@write').its('response.statusCode').should('equal', 201);
        cy.get('[data-test=dictionary-link]').click();
        filterBoardTo(HERO_KEY);
        cellOf(HERO_KEY, 'Español').should('have.value', HERO_SPANISH);

        cy.step('a save that fails keeps the text, says so on the cell, and Back asks');
        cy.intercept('PUT', '**/locales/es/apps/*/entries/*', { statusCode: 500, body: {} }).as(
            'failing'
        );
        cellOf(HERO_KEY, 'Español').clear();
        cellOf(HERO_KEY, 'Español').type('Texto nuevo{enter}');
        cy.wait('@failing');
        cy.contains('This cell could not be saved').should('exist');
        cy.go('back');
        cy.get('[data-test=app-dialog]').should('be.visible');

        cy.step('Stay keeps the text in the field');
        cy.get('[data-test=app-dialog-cancel]').click();
        cy.get('[data-test=app-dialog]').should('not.exist');
        cellOf(HERO_KEY, 'Español').should('have.value', 'Texto nuevo');

        cy.step('once the write works again, Enter saves and Back leaves silently');
        cy.intercept('PUT', '**/locales/es/apps/*/entries/*', (request) => {
            request.continue();
        }).as('working');
        cellOf(HERO_KEY, 'Español').type('{enter}');
        cy.wait('@working').its('response.statusCode').should('equal', 200);
        cy.go('back');
        // The list first: straight after Back, no question could have opened yet.
        cy.location('pathname').should('equal', '/en/locales');
        cy.get('[data-test=app-dialog]').should('not.exist');
        cy.get('[data-test=dictionary-link]').click();
        filterBoardTo(HERO_KEY);
        cellOf(HERO_KEY, 'Español').should('have.value', 'Texto nuevo');
    });

    it('never overwrites a colleague’s word unseen, and shows a lost create as saved', () => {
        cy.step('a colleague changes a stored word while it is being typed over');
        cy.loginAs('editor');
        cy.apiAs<{ id: string }>('admin', 'POST', SPANISH_ENTRIES, {
            key: SHARED_KEY,
            value: 'Primero'
        }).then((entry) => {
            const path = `${SPANISH_ENTRIES}/${String(entry?.id)}`;
            cy.visit('/en/locales/dictionary');
            filterBoardTo(SHARED_KEY);
            cy.intercept('PUT', '**/locales/es/apps/*/entries/*').as('save');
            cellOf(SHARED_KEY, 'Español').clear();
            cellOf(SHARED_KEY, 'Español').type('Mi texto');
            cy.apiAs('admin', 'PUT', path, { value: 'Del colega' });
            cellOf(SHARED_KEY, 'Español').blur();
            cy.wait('@save').its('response.statusCode').should('equal', 412);
            spanishCellOf(SHARED_KEY).should('contain.text', 'Del colega');
            cellOf(SHARED_KEY, 'Español').should('have.value', 'Mi texto');
            cy.get('[data-test=dictionary-cell-saved]').should('not.exist');

            cy.step('leaving the cell again sends nothing; Enter saves over the colleague');
            cellOf(SHARED_KEY, 'Español').focus();
            cellOf(SHARED_KEY, 'Español').blur();
            cellOf(SHARED_KEY, 'Español').type('{enter}');
            cy.wait('@save').then(({ request, response }) => {
                expect(request.headers).to.have.property('if-match');
                expect(response?.statusCode).to.equal(200);
            });
            cy.get('[data-test=dictionary-cell-saved]').should('exist');
            cy.get('@save.all').should('have.length', 2);
            cy.apiAs<{ value: string }>('admin', 'GET', path)
                .its('value')
                .should('equal', 'Mi texto');
        });

        cy.step('a colleague fills an empty cell first; Enter then edits, with no second create');
        cy.visit('/en/locales/dictionary');
        filterBoardTo(HERO_KEY);
        cy.intercept('POST', '**/locales/es/apps/*/entries').as('create');
        cy.intercept('PUT', '**/locales/es/apps/*/entries/*').as('over');
        cellOf(HERO_KEY, 'Español').type(HERO_SPANISH);
        cy.apiAs('admin', 'POST', SPANISH_ENTRIES, { key: HERO_KEY, value: 'Aviso del colega' });
        cellOf(HERO_KEY, 'Español').blur();
        cy.wait('@create').its('response.statusCode').should('equal', 409);
        spanishCellOf(HERO_KEY).should('contain.text', 'Aviso del colega');
        cellOf(HERO_KEY, 'Español').type('{enter}');
        cy.wait('@over').its('response.statusCode').should('equal', 200);
        cy.get('@create.all').should('have.length', 1);

        cy.step('a create whose answer is lost is shown saved, and edited next');
        cy.get('[data-test=dictionary-new-key] input').type(`${LOST_KEY}{enter}`);
        filterBoardTo(LOST_KEY);
        cy.intercept('POST', '**/locales/es/apps/*/entries', (request) => {
            request.continue((response) => {
                response.send({ statusCode: 502, body: '' });
            });
        }).as('lost');
        cellOf(LOST_KEY, 'Español').type('Perdido{enter}');
        cy.wait('@lost');
        cy.get('[data-test=dictionary-cell-saved]').should('exist');
        cellOf(LOST_KEY, 'Español').should('not.have.attr', 'aria-invalid', 'true');
        cellOf(LOST_KEY, 'Español').type(' y hallado{enter}');
        cy.wait('@over').its('response.statusCode').should('equal', 200);
    });
});
