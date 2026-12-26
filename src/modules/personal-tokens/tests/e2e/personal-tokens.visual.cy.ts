/**
 * @module
 * Cypress visual-regression route list for the personal-tokens module, run through the shared
 * `sweepVisual` helper: the customer's own list with the seeded token. Its prefix is random at each
 * boot and its dates follow today, so those cells are redacted.
 *
 * Not part of `npm run complete`: run with `npm run test:e2e:visual`, and re-record with
 * `npm run test:e2e:visual:update` only after LOOKING at the diff image.
 */
import { sweepVisual } from '../../../../../tests/support/e2e/visual-sweep';

sweepVisual(
    'personal-tokens',
    [
        {
            name: 'personal-tokens-list',
            route: '/en/account/personal-tokens',
            readySelector: '#personal-tokens-list-page [data-test=list-row]',
            redact: [
                '[data-test=personal-token-prefix]',
                '[data-test=personal-token-created]',
                '[data-test=personal-token-expires]',
                '[data-test=personal-token-last-used]'
            ]
        }
    ],
    'user'
);
