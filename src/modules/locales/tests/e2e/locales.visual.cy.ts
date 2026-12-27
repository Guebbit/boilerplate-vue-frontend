/**
 * @module
 * Declares this module's screens (and their ready selectors) to the shared `sweepVisual` runner,
 * which visits each and diffs a screenshot against its stored baseline.
 *
 * Not part of `npm run complete`: run with `npm run test:e2e:visual`, and re-record with
 * `npm run test:e2e:visual:update` only after LOOKING at the diff image.
 */
import { sweepVisual } from '../../../../../tests/support/e2e/visual-sweep';

sweepVisual(
    'locales',
    [
        /**
         * Ready selectors are DATA rows, not the page shell: the shell exists before the API
         * answers, and a baseline of the loading state is stable, meaningless, and never fails.
         */
        ['locales-list', '/en/locales', '[data-test=list-row]'],
        /**
         * The board's header counts arrive with the LAST language's baselines, well after the
         * first row: a row-ready baseline photographs the counts half-computed.
         */
        {
            name: 'locales-dictionary',
            route: '/en/locales/dictionary',
            readySelector: '[data-test=dictionary-missing-count]',
            // They count the app's own dictionary: any new text anywhere moves them.
            redact: ['[data-test=dictionary-key-count]', '[data-test=dictionary-missing-count]']
        },
        {
            name: 'locale-entries',
            route: '/en/locales/it',
            readySelector: '[data-test=list-row]',
            // "Updated" is the moment an entry was last written, which is this run's boot time.
            redact: ['#locale-entries-page tbody td:nth-child(4)']
        },
        {
            /**
             * The generic translation door has no static path — it needs a real note's id —
             * so `route`/`readySelector` only get the sweep past its own list-row wait; `prepare`
             * re-navigates to the real target and repeats the ready/settle wait against IT,
             * before the freeze and the snapshot below run.
             */
            name: 'entity-translations',
            route: '/en/locales',
            readySelector: '[data-test=list-row]',
            // The note is made fresh each run, so its id in the subject line differs every time.
            redact: ['[data-test=entity-subject]'],
            prepare: () => {
                cy.createNote().then(({ id }) => {
                    // An `it` row, so a panel is open; fixed text, so the baseline is stable.
                    cy.seedNoteTranslations(id, { it: 'Titolo di prova' });
                    cy.visit(`/en/locales/translations/note/${id}`);
                });
                cy.get('[data-test=translation-tabs]').should('exist');
                cy.get('h1').should('be.visible');
                cy.settleNetwork();
            }
        }
    ],
    'admin'
);
