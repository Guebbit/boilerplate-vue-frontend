// requires-module: locales
/**
 * @module
 * AT1 · Launch a new language. An editor registers German switched off, fills its dictionary
 * three ways (one key by hand, a JSON import that merges, an inline edit), trims it, exports it
 * back, then switches it on: a guest sees it in the switcher and reads a German string on the
 * legal notice. Last, the fallback `en` refuses to be deleted, the new language deletes, and its old
 * address opens the same page in the visitor's own language. A product's German text, drafted while
 * it was off, is the shop half: `at1b-…`.
 *
 * The editor holds every `locales.any.*` key (`shared/rules/authorization-roles.generated.yaml`), so this is
 * their story, not the admin's. An editor also READS inactive languages, which is why the
 * "not offered yet" check is made as a guest, not from the editor's own switcher.
 */

/** The language this story launches: a tag the seed does not know and the app ships no file for. */
const TAG = 'de';

/** The native name the editor gives it once it is live. */
const RENAMED = 'Deutsch (Deutschland)';

/** What the JSON import brings: two nested keys, in the shape a translator's file has. */
const IMPORTED = {
    'static-pages': { legal: { title: 'Impressum' } },
    generic: { reset: 'Zuruecksetzen' }
};

/** The one key added by hand, in the entry dialog. */
const BY_HAND = { key: 'generic.search', value: 'Suchen' };

/** A sentence the inline edit writes over an imported value. */
const EDITED_RESET = 'Zurueck auf Anfang';

/** The slice of a language this story reads from `GET /locales`. */
interface LocaleRow {
    tag: string;
    active: boolean;
}

/** The slice of `GET /locales` this story reads. */
interface LocalesAnswer {
    locales: LocaleRow[];
}

/**
 * What a visitor with no session is offered, read straight off the public API.
 *
 * @returns a chain yielding whether {@link TAG} is listed, and whether it is switched on
 */
const offeredToGuests = (): Cypress.Chainable<'absent' | 'listed-off' | 'offered'> =>
    cy
        .env(['apiUrl'])
        .then(({ apiUrl }) =>
            cy.task<{ body: LocalesAnswer }>('guestApi', {
                apiUrl: String(apiUrl),
                path: '/locales'
            })
        )
        .then((response) => {
            const row = response.body.locales.find((found) => found.tag === TAG);
            if (!row) return 'absent';
            return row.active ? 'offered' : 'listed-off';
        });

/**
 * Opens the entries page of the new language from the list, by the row button's own address,
 * and narrows it to the frontend dictionary (so the add and import dialogs default to it).
 */
const openEntriesOfNewLanguage = (): void => {
    cy.visit('/en/locales');
    cy.get(`[data-test=row-entries][href$="/locales/${TAG}"]`).click();
    cy.get('[data-test=entry-create]').should('be.visible');
    cy.pickOption('[data-test=entries-filter-app]', /Frontend/);
    cy.get('[data-test=entries-filter-text] input').type('{enter}');
};

/**
 * Reads the JSON the export button downloaded.
 *
 * @returns a chain yielding the parsed dictionary
 */
const downloadedExport = (): Cypress.Chainable<unknown> =>
    cy.readFile(`${Cypress.config('downloadsFolder')}/${TAG}.demo-fe.json`);

describe('AT1 · Launch a new language', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('creates it inactive, fills and exports its dictionary, activates it, then deletes it', () => {
        cy.step('the editor registers German, switched off');
        cy.loginAs('editor');
        cy.visit('/en/locales');
        cy.get('[data-test=language-create]').click();
        cy.get('[data-test=language-tag] input').type(TAG);
        cy.get('[data-test=language-name] input').type('German');
        cy.get('[data-test=language-native-name] input').type('Deutsch');
        cy.get('[data-test=language-active] input').uncheck({ force: true });
        cy.get('[data-test=language-save]').click();
        cy.get('[data-test=language-form]').should('not.exist');
        cy.get(`[data-test=row-entries][href$="/locales/${TAG}"]`).should('exist');

        cy.step('registering the same tag again is refused, in place');
        cy.get('[data-test=language-create]').click();
        cy.get('[data-test=language-tag] input').type(TAG);
        cy.get('[data-test=language-name] input').type('German again');
        cy.get('[data-test=language-native-name] input').type('Deutsch');
        cy.get('[data-test=language-save]').click();
        cy.get('[data-test=language-form]').should('exist');
        cy.get('[data-test=language-form-error]').should('contain.text', 'already registered');
        cy.get(`[data-test=row-entries][href$="/locales/${TAG}"]`).should('have.length', 1);
        cy.get('body').type('{esc}');
        cy.get('[data-test=language-form]').should('not.exist');

        cy.step('a guest is not offered it yet');
        offeredToGuests().should('equal', 'absent');

        cy.step('one key added by hand');
        openEntriesOfNewLanguage();
        cy.get('[data-test=entries-empty]').should('exist');
        cy.get('[data-test=entry-create]').click();
        cy.get('[data-test=entry-key] input').type(BY_HAND.key);
        cy.get('[data-test=entry-value] textarea').first().type(BY_HAND.value);
        cy.get('[data-test=entry-save]').click();
        cy.get('[data-test=entry-form]').should('not.exist');
        cy.get('[data-test=entry-value-field]').should('have.length', 1);

        cy.step('a JSON file imported in merge mode keeps the key added by hand');
        cy.get('[data-test=entries-import-open]').click();
        cy.get('[data-test=import-file] input[type=file]').selectFile(
            {
                contents: Cypress.Buffer.from(JSON.stringify(IMPORTED)),
                fileName: `${TAG}.json`,
                mimeType: 'application/json'
            },
            { force: true }
        );
        cy.get('[data-test=import-preview]').should('exist');
        cy.get('[data-test=import-submit]').click();
        cy.get('[data-test=app-dialog-confirm]').click();
        cy.get('[data-test=entries-import]').should('not.exist');
        cy.get('[data-test=entry-value-field]').should('have.length', 3);

        cy.step('an inline edit saves on Enter and shows its tick');
        cy.get('[data-test=entries-filter-text] input').type('Zuruecksetzen{enter}');
        cy.get('[data-test=entry-value-field]').should('have.length', 1);
        cy.get('[data-test=entry-value-field] input').clear();
        cy.get('[data-test=entry-value-field] input').type(`${EDITED_RESET}{enter}`);
        cy.get('[data-test=entry-saved]').should('exist');

        cy.step('a colleague changes the row meanwhile: warned above the table, Enter saves over');
        cy.intercept('PUT', `**/locales/${TAG}/apps/*/entries/*`).as('rowSave');
        cy.get('[data-test=entry-value-field] input').clear();
        cy.get('[data-test=entry-value-field] input').type('Meine Fassung');
        cy.apiAs<{ items: { id: string }[] }>(
            'admin',
            'GET',
            `/locales/${TAG}/apps/demo-fe/entries?text=generic.reset`
        ).then((page) => {
            cy.apiAs(
                'admin',
                'PUT',
                `/locales/${TAG}/apps/demo-fe/entries/${String(page?.items[0]?.id)}`,
                {
                    value: 'Vom Kollegen'
                }
            );
        });
        cy.get('[data-test=entry-value-field] input').blur();
        cy.wait('@rowSave').its('response.statusCode').should('equal', 412);
        cy.get('[data-test=entries-row-action-error]').should('contain.text', 'Vom Kollegen');
        cy.get('[data-test=entry-value-field] input').type('{enter}');
        cy.wait('@rowSave').its('response.statusCode').should('equal', 200);
        cy.get('[data-test=entries-row-action-error]').should('not.exist');
        // Back to the text the export below expects.
        cy.get('[data-test=entry-value-field] input').clear();
        cy.get('[data-test=entry-value-field] input').type(`${EDITED_RESET}{enter}`);
        cy.wait('@rowSave').its('response.statusCode').should('equal', 200);

        cy.step('the text filter narrows, and a confirmed delete removes the hand-made key');
        cy.get('[data-test=entries-filter-text] input').clear();
        cy.get('[data-test=entries-filter-text] input').type(`${BY_HAND.value}{enter}`);
        cy.get('[data-test=entry-value-field]').should('have.length', 1);
        cy.get('[data-test=entry-delete]').click();
        cy.get('[data-test=app-dialog-confirm]').click();
        cy.get('[data-test=entries-empty]').should('exist');
        cy.get('[data-test=entries-filter-text] input').clear();
        cy.get('[data-test=entries-filter-text] input').type('{enter}');
        cy.get('[data-test=entry-value-field]').should('have.length', 2);

        cy.step('the export is exactly what is stored');
        cy.get('[data-test=entries-export]').click();
        downloadedExport().should('deep.equal', {
            'static-pages': IMPORTED['static-pages'],
            generic: { reset: EDITED_RESET }
        });

        cy.step('switched on, it is offered to a guest and renders the legal notice');
        cy.visit('/en/locales');
        cy.get(`[data-language=${TAG}] [data-test=row-activate]`).click();
        cy.get(`[data-language=${TAG}] [data-test=row-deactivate]`).should('exist');
        offeredToGuests().should('equal', 'offered');
        cy.logout();
        cy.visit('/en');
        cy.get('[data-test=language-switcher]').first().click();
        cy.get(`[data-test=language-option-${TAG}]`).click();
        cy.url().should('include', `/${TAG}`);
        cy.visit(`/${TAG}/legal`);
        cy.get('h1').should('contain.text', IMPORTED['static-pages'].legal.title);

        cy.loginAs('editor');
        cy.visit('/en/locales');

        cy.step('the editor renames it, switches it off, and only staff see it as a draft');
        cy.get(`[data-language=${TAG}] [data-test=row-edit]`).click();
        cy.get('[data-test=language-native-name] input').clear();
        cy.get('[data-test=language-native-name] input').type(RENAMED);
        cy.get('[data-test=language-save]').click();
        cy.get('[data-test=language-form]').should('not.exist');
        // `data-language` sits on the actions cell; the name and the chip are in the same table row.
        cy.get(`[data-language=${TAG}]`).closest('tr').should('contain.text', RENAMED);
        cy.get(`[data-language=${TAG}] [data-test=row-deactivate]`).click();
        cy.get(`[data-language=${TAG}] [data-test=row-activate]`).should('exist');
        cy.get(`[data-language=${TAG}]`)
            .closest('tr')
            .find('[data-test=language-active-chip]')
            .should('contain.text', 'Disabled');
        offeredToGuests().should('not.equal', 'offered');
        cy.visit('/en');
        cy.get('[data-test=language-switcher]').first().click();
        cy.get(`[data-test=language-draft-${TAG}]`).should('exist');
        cy.logout();
        cy.visit('/en');
        cy.get('[data-test=language-switcher]').first().click();
        cy.get('[data-test=language-option-en]').should('exist');
        cy.get(`[data-test=language-option-${TAG}]`).should('not.exist');

        cy.step('switched on again, a guest is offered it once more');
        cy.loginAs('editor');
        cy.visit('/en/locales');
        cy.get(`[data-language=${TAG}] [data-test=row-activate]`).click();
        cy.get(`[data-language=${TAG}] [data-test=row-deactivate]`).should('exist');
        offeredToGuests().should('equal', 'offered');

        cy.step(
            'the fallback language offers no deletion, the new one is deleted while still live'
        );
        // The server's flags decide: the fallback has neither a delete nor a deactivate button.
        cy.get('[data-language=en] [data-test=row-delete]').should('not.exist');
        cy.get('[data-language=en] [data-test=row-deactivate]').should('not.exist');
        cy.get(`[data-test=row-entries][href$="/locales/en"]`).should('exist');
        // A live language deletes directly; the confirm names that it is live.
        cy.get(`[data-language=${TAG}] [data-test=row-delete]`).click();
        cy.get('[data-test=app-dialog-confirm]').click();
        cy.get(`[data-test=row-entries][href$="/locales/${TAG}"]`).should('not.exist');
        offeredToGuests().should('equal', 'absent');

        cy.step(
            'an old address of the deleted language opens the same page, in their own language'
        );
        cy.visit(`/${TAG}/legal`);
        cy.location('pathname').should('equal', '/en/legal');
        cy.get('h1').should('contain.text', 'Legal notice');
    });
});
