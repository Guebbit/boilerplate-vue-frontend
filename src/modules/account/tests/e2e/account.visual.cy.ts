/**
 * @module
 * Screen list for this module's own visual-regression sweep — the mechanism lives in
 * `tests/support/e2e/visual-sweep.ts`; this file only names the screen(s) to snapshot.
 *
 * Baselines live in `__snapshots__/` beside this file, so deleting the module deletes its
 * photographs too. Not part of `npm run complete`: run with `npm run test:e2e:visual`, and
 * re-record with `npm run test:e2e:visual:update` only after LOOKING at the diff image.
 */
import { sweepVisual } from '../../../../../tests/support/e2e/visual-sweep';
import { seedAccount } from '../../../../../tests/support/e2e/scenario';

sweepVisual('account', [
    // The narrow-form family, at full width on a phone.
    {
        name: 'login',
        route: '/en/login',
        readySelector: '#login-page',
        viewports: ['desktop', 'phone']
    }
]);

/**
 * What changes on every seed of the profile: the about card's dates are stamped with the seeding
 * time, and the clock freeze covers only the browser. A consultation row carries the time of a
 * staff read.
 */
const PROFILE_REDACT = ['[data-test=profile-about] dd'];

/**
 * Consultation rows only exist once staff has read this profile, so a fresh demo may have none.
 */
const PROFILE_REDACT_IF_PRESENT = ['[data-test=consultation-row]'];

sweepVisual(
    'account — signed in',
    [
        // Off by default — the 2FA panel in its ordinary, nothing-armed state.
        {
            name: 'profile, 2FA panel off',
            route: '/en/profile',
            readySelector: '#profile-page',
            redact: PROFILE_REDACT,
            redactIfPresent: PROFILE_REDACT_IF_PRESENT
        },
        {
            /**
             * Reached through a real enrollment, not `cy.visit` — the code comes from the demo
             * outbox, and the backup codes only exist once the confirm call has actually armed
             * the method. `cy.skipUnlessDemo()` inside `prepare` narrows this ONE case to the
             * demo profile without touching the rest of the sweep.
             */
            name: 'profile, 2FA backup codes',
            route: '/en/profile',
            readySelector: '#profile-page',
            prepare: () => {
                cy.skipUnlessMailbox();
                cy.get('[data-test=two-factor-add-email]').click();
                cy.get('[data-test=two-factor-enroll]').should('be.visible');
                cy.typeMailedTwoFactorCode(
                    seedAccount('user').email,
                    '[data-test=two-factor-enroll-code]'
                );
                cy.get('[data-test=two-factor-enroll-confirm]').click();
                cy.get('[data-test=two-factor-backup-codes]').should('be.visible');
            },
            // Freshly random on every enrollment — the layout is what this screen pins.
            redact: ['[data-test=backup-codes-list] li', ...PROFILE_REDACT],
            redactIfPresent: PROFILE_REDACT_IF_PRESENT
        }
    ],
    'user'
);

sweepVisual(
    'account — 2FA login challenge',
    [
        {
            /**
             * Same reasoning as the a11y sweep's equivalent case: the challenge is claim-check
             * state the Pinia store holds in memory, unreachable by `cy.visit` alone.
             */
            name: 'login, 2FA challenge',
            route: '/en/login',
            readySelector: '#login-page',
            prepare: () => {
                cy.skipUnlessMailbox();
                cy.loginAs('user');
                cy.enrollEmailTwoFactor(seedAccount('user').email);
                cy.logout();
                cy.visit('/en/login');
                cy.get('[type=email]').type(seedAccount('user').email);
                cy.get('[type=password]').type(seedAccount('user').password);
                cy.get('form').submit();
                cy.get('#two-factor-challenge-page').should('exist');
            }
        }
    ]
    // Signed out at the start — the whole point of the challenge screen.
);
