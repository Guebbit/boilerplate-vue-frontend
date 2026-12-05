/**
 * @module
 * End-to-end coverage of the generic translation door's own screen on a `note`, the one
 * translatable subject every tier ships: an editor changes a translation and the note's own
 * page shows it, and a swipe inside a field leaves the language alone.
 *
 * The product twin (`products/tests/e2e/entity-translations.cy.ts`) adds what only the shop can
 * show: the storefront reflecting the edit and the link from the product edit page.
 */
import { applyViewport } from '../../../../../tests/support/e2e/apply-viewport';

describe('Entity translations on a note — the generic admin door', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.loginAs('admin');
    });

    it('an edited translation reaches the note page', () => {
        const originalItTitle = `IT original ${Date.now()}`;
        const editedItTitle = `IT edited ${Date.now()}`;

        cy.createNote({ title: `EN ${Date.now()}` }).then(({ id }) => {
            cy.seedNoteTranslations(id, { it: originalItTitle });
            cy.visit(`/en/notes/${id}`);
            cy.get('[data-test=note-translations]').click();

            cy.get('[data-test=translation-tab-it]').click();
            // Scoped to the `it` PANEL: every open locale's fields stay in the DOM, so `:visible` races the tab transition.
            cy.get(
                '#translation-panel-it [data-test=entity-translation-field][data-field=title]'
            ).clear();
            cy.get(
                '#translation-panel-it [data-test=entity-translation-field][data-field=title]'
            ).type(editedItTitle);
            cy.get('[data-test=entity-translations-save]').click();
            cy.contains('Translations saved').should('exist');

            cy.visit(`/it/notes/${id}`);
            cy.contains(editedItTitle).should('exist');
            cy.contains(originalItTitle).should('not.exist');
        });
    });

    it('marks a translation outdated once the note’s own title changes', () => {
        cy.createNote({ title: `EN outdated ${Date.now()}` }).then(({ id }) => {
            cy.seedNoteTranslations(id, { it: `IT outdated ${Date.now()}` });
            cy.apiAs('admin', 'PATCH', `/notes/${id}`, { title: `EN changed ${Date.now()}` });

            cy.visit(`/en/locales/translations/note/${id}`);
            cy.get('[data-test=translation-tab-it]').click();

            cy.get('#translation-panel-it [data-test=entity-translation-outdated]').should('exist');
        });
    });

    /*
     * Appended last: touch emulation leaks into the tests after it in live Chromium (the desktop
     * pointer is lost), so nothing may follow this block.
     */
    describe('on a touch screen', () => {
        it('keeps the language when a swipe starts inside a field', () => {
            /**
             * Two languages besides the default one: the default is the note's own text and has
             * no tab here. Rows come back sorted by locale, so Spanish opens first.
             */
            cy.createNote({ title: `EN swipe ${Date.now()}` }).then(({ id }) => {
                cy.seedNoteTranslations(id, {
                    es: `ES swipe ${Date.now()}`,
                    it: `IT swipe ${Date.now()}`
                });
                applyViewport('phone');
                cy.visit(`/en/locales/translations/note/${id}`);

                cy.get('[data-test=translation-tab-es]').should(
                    'have.attr',
                    'aria-selected',
                    'true'
                );
                cy.get('#translation-panel-es [data-field=title] textarea')
                    .invoke('val')
                    .then((typed) => {
                        cy.get('#translation-panel-es [data-field=title] textarea').realSwipe(
                            'toLeft',
                            { length: 120 }
                        );

                        cy.get('[data-test=translation-tab-es]').should(
                            'have.attr',
                            'aria-selected',
                            'true'
                        );
                        cy.get('#translation-panel-es [data-field=title] textarea').should(
                            'have.value',
                            typed
                        );
                    });
            });
        });
    });
});
