// requires-module: account, notes, observability, webhooks
/**
 * @module
 * IN6 · Keep a webhook healthy from the UI, as the manager. A subscription is refused for an unsafe
 * address, then made; its secret is shown, rotated, and the old one removed, with the last one
 * refused. It is switched off, found by the list filter, and stays silent through a note; switched
 * back on, it gets a delivery row. The admin sees it too, and the manager deletes it.
 *
 * A second case reads a secret again after two rotations: at once right after signing in, only
 * after "Confirm it's you" five minutes later, and the reading leaves a line in the history.
 *
 * Run as the manager on purpose: webhooks are not an admin-only corner. The subscription's URL is a
 * unique path on the seeded receiver's origin, the one address the SSRF guard exempts. Whether the
 * receiver accepts the delivery depends on the profile, so the log's status filter is checked
 * against the status the row actually shows.
 */
import {
    deliveriesOf,
    publishNote,
    seededSubscription,
    sinkEndpoint,
    setEnabledOnTheDetailPage
} from '../../../support/e2e/integrator';
import { eventually } from '../../../support/e2e/steps';
import { expectDialogKeyboardPattern } from '../../../support/e2e/dialog-keyboard';

/**
 * The subscription's address, unique per run: a path on the demo receiver's own origin, the only
 * address the SSRF guard lets a private address through. Read from the seed before each case.
 */
let endpoint = '';

/** What the SSRF guard's refusal says, as the form shows it. */
const REFUSED_ADDRESS = 'cannot be a webhook target';

/** Past the critical window (300 s), inside the access token's own life (600 s). */
const PAST_CRITICAL_MS = 400_000;

/** The "Show" button of the first row, the ring's oldest secret. */
const SHOW_FIRST = '[data-test=webhook-secret-row]:first-of-type [data-test=webhook-secret-show]';

/**
 * Fills the create form's address and picks the one event, then submits.
 *
 * @param address - the URL to type
 */
const submitTheCreateForm = (address: string): void => {
    cy.get('[data-test=webhook-url] input').clear();
    cy.get('[data-test=webhook-url] input').type(address);
    cy.get('form').submit();
};

/**
 * Reads a new secret from its window, ticks that it is saved, and closes it.
 *
 * @returns a chain yielding the secret that was shown
 */
const readAndDismissTheSecret = (): Cypress.Chainable<string> =>
    cy
        .get('[data-test=secret-reveal-value]')
        .invoke('text')
        .then((text) => text.trim())
        .then((secret) => {
            expect(secret, 'a signing secret').to.match(/^whsec_/);
            cy.get('[data-test=secret-reveal-confirm-saved] input').click();
            cy.get('[data-test=secret-reveal-continue]').click();
            return cy.wrap(secret, { log: false });
        });

/**
 * Checks the window of a secret read again: it shows that secret and asks for no tick.
 *
 * @param secret - the secret the window must hold
 */
const expectShownAgain = (secret: string): void => {
    cy.get('[data-test=secret-reveal-value]')
        .invoke('text')
        .then((text) => {
            expect(text.trim(), 'the secret read again').to.equal(secret);
        });
    cy.get('[data-test=secret-reveal-confirm-saved]').should('not.exist');
};

/** Answers "Confirm it's you" with the manager's password and the code their app shows. */
const confirmAsTheManager = (): void => {
    cy.accountOf('manager').then(({ password, totpSecret }) => {
        cy.get('[data-test=reauth-dialog-password] input').type(password);
        cy.env(['apiUrl']).then(({ apiUrl }) => {
            cy.task<string>('loginTotpCode', { secret: totpSecret, apiUrl: String(apiUrl) }).then(
                (code) => {
                    cy.get('[data-test=reauth-dialog-otp] input').type(code);
                }
            );
        });
    });
    cy.get('[data-test=reauth-dialog-submit]').click();
    cy.get('[data-test=reauth-dialog]').should('not.exist');
};

describe('IN6 · Keep a webhook healthy from the UI', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
        sinkEndpoint(`/in6-${String(Date.now())}`).then((url) => {
            endpoint = url;
        });
    });

    it('refuses an unsafe address, rotates and removes secrets, and stays silent while off', () => {
        cy.step('the manager is refused a plain-http address, and a private one');
        cy.loginAs('manager');
        cy.visit('/en/webhooks/subscriptions/create');
        cy.pickOption('[data-test=webhook-event-types]', 'note.published');
        cy.get('body').type('{esc}');
        submitTheCreateForm('http://example.com/in6');
        cy.get('[data-test=webhook-url]').should('contain.text', 'must use https');
        submitTheCreateForm('https://10.0.0.1/in6');
        cy.get('#webhook-create-page').should('contain.text', REFUSED_ADDRESS);
        cy.get('[data-test=secret-reveal]').should('not.exist');

        cy.step('a safe address is accepted, and its secret is shown once');
        submitTheCreateForm(endpoint);
        readAndDismissTheSecret().then((first) => {
            cy.get('#webhook-target').should('exist');
            cy.get('[data-test=webhook-secret-row]').should('have.length', 1);
            cy.get('body').should('not.contain.text', first);

            cy.step('rotating shows a second secret once, and the ring then holds two');
            cy.get('[data-test=webhook-rotate-secret]').click();
            readAndDismissTheSecret().then((second) => {
                expect(second, 'a different secret').to.not.equal(first);
                cy.get('[data-test=webhook-secret-row]').should('have.length', 2);
                cy.get('body').should('not.contain.text', second);
            });

            cy.step('the old one says when it stops signing, and the newest is the current one');
            cy.get('[data-test=webhook-secret-retires]')
                .first()
                .should('not.contain.text', 'Current');
            cy.get('[data-test=webhook-secret-retires]').last().should('contain.text', 'Current');

            cy.step('removing the old one leaves one, and the last has no remove button');
            cy.get('[data-test=webhook-secret-remove]').first().click();
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.get('[data-test=webhook-secret-row]').should('have.length', 1);
            cy.get('[data-test=webhook-secret-remove]').should('not.exist');
        });

        cy.step('the admin sees the manager’s subscription');
        cy.apiAs<{ items: { id: string; url: string }[] }>(
            'admin',
            'GET',
            '/webhooks/subscriptions'
        ).then((page) => {
            const mine = page?.items.find((subscription) => subscription.url === endpoint);
            if (!mine) throw new Error('IN6: the admin cannot see the manager’s subscription');

            cy.step('the manager pauses it, and the list filter finds it under Paused');
            setEnabledOnTheDetailPage(mine.id, endpoint, false);
            cy.visit('/en/webhooks/subscriptions');
            cy.pickOption('[data-test=filter-enabled]', 'Paused');
            cy.contains('[data-test=list-row]', endpoint).should('exist');
            cy.pickOption('[data-test=filter-enabled]', 'Enabled');
            cy.contains('[data-test=list-row]', endpoint).should('not.exist');

            cy.step(
                'a note is published while it is off: the shop’s own receiver hears, this one not'
            );
            seededSubscription().then((seeded) => {
                deliveriesOf(seeded.id).then((before) => {
                    publishNote();
                    eventually(
                        () => deliveriesOf(seeded.id),
                        (rows) => rows.length > before.length,
                        'a delivery row for the shop’s own receiver'
                    );
                    deliveriesOf(mine.id).should('have.length', 0);
                });
            });

            cy.step('switched back on, the next note gets a delivery row, filtered in the log');
            setEnabledOnTheDetailPage(mine.id, endpoint, true);
            publishNote();
            eventually(
                () => deliveriesOf(mine.id),
                (rows) => rows.length === 1,
                'one delivery row for the subscription switched back on'
            );
            cy.visit('/en/webhooks/deliveries');
            cy.pickOption('[data-test=webhook-delivery-filter-subscription]', endpoint);
            cy.get('[data-test=webhook-delivery-row]').should('have.length', 1);
            cy.get('[data-test=webhook-delivery-event]').should('have.text', 'note.published');
            cy.get('[data-test=webhook-delivery-status]')
                .invoke('attr', 'data-status')
                .then((shown) => {
                    const own = `${shown?.charAt(0).toUpperCase() ?? ''}${shown?.slice(1) ?? ''}`;
                    const other = shown === 'succeeded' ? 'Exhausted' : 'Succeeded';
                    cy.pickOption('[data-test=webhook-delivery-filter-status]', own);
                    cy.get('[data-test=webhook-delivery-row]').should('have.length', 1);
                    cy.pickOption('[data-test=webhook-delivery-filter-status]', other);
                    cy.get('[data-test=webhook-delivery-row]').should('not.exist');
                });

            cy.step('the manager deletes it from its own page');
            cy.visit(`/en/webhooks/subscriptions/${mine.id}`);
            cy.get('[data-test=webhook-delete]').click();
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.url().should('match', /\/webhooks\/subscriptions$/);
            // The seeded receiver's row first: before the list loads, no row is there to find.
            seededSubscription().then(({ url }) => {
                cy.contains('[data-test=list-row]', url).should('exist');
            });
            cy.contains('[data-test=list-row]', endpoint).should('not.exist');
        });
    });

    it('reads a secret again, and rotates twice without losing one', () => {
        // The five-minute window is passed by moving the backend's clock.
        cy.skipUnlessDemo();

        cy.step('the manager makes a webhook and keeps its secret');
        cy.loginAs('manager');
        cy.visit('/en/webhooks/subscriptions/create');
        cy.pickOption('[data-test=webhook-event-types]', 'note.published');
        cy.get('body').type('{esc}');
        submitTheCreateForm(endpoint);
        readAndDismissTheSecret().then((first) => {
            cy.get('#webhook-target').should('exist');

            cy.step('rotating twice leaves three, the two replaced ones still signing');
            cy.get('[data-test=webhook-rotate-secret]').click();
            readAndDismissTheSecret();
            cy.get('[data-test=webhook-secret-row]').should('have.length', 2);
            cy.get('[data-test=webhook-rotate-secret]').click();
            readAndDismissTheSecret();
            cy.get('[data-test=webhook-secret-row]').should('have.length', 3);
            cy.get('[data-test=webhook-secret-retires]').each(($cell, index) => {
                if (index < 2) expect($cell.text()).to.not.contain('Current');
                else expect($cell.text()).to.contain('Current');
            });

            cy.step('right after signing in, the first one is shown with no question');
            cy.get(SHOW_FIRST).click();
            expectShownAgain(first);
            cy.get('[data-test=reauth-dialog]').should('not.exist');
            cy.get('[data-test=secret-reveal-continue]').click();
            cy.get('[data-test=secret-reveal]').should('not.exist');
            cy.get('body').should('not.contain.text', first);

            cy.step('the window opens, traps and closes by keyboard, back on its button');
            expectDialogKeyboardPattern(SHOW_FIRST, '[data-test=secret-reveal]');

            cy.step('five minutes later it asks who is there, and "Cancel" shows nothing');
            cy.travel(PAST_CRITICAL_MS);
            cy.get(SHOW_FIRST).click();
            cy.get('[data-test=reauth-dialog-password]').should('be.visible');
            cy.get('[data-test=reauth-dialog-otp]').should('be.visible');
            cy.get('[data-test=reauth-dialog-cancel]').click();
            cy.get('[data-test=reauth-dialog]').should('not.exist');
            cy.get('[data-test=secret-reveal]').should('not.exist');

            cy.step('password and code show the same secret, and Escape returns to the button');
            cy.get(SHOW_FIRST).click();
            confirmAsTheManager();
            expectShownAgain(first);
            cy.realPress('Escape');
            cy.get('[data-test=secret-reveal]').should('not.exist');
            cy.focused().should('match', SHOW_FIRST);

            cy.step('the history has a line for the reading, and never the secret');
            cy.location('pathname').then((path) => {
                cy.switchUser('admin');
                cy.visit(path);
                cy.get('[data-test=webhook-history]').click();
                cy.contains(
                    '[data-test=list-row]',
                    'admin.webhook_subscription.secret_read'
                ).should('exist');
                cy.get('body').should('not.contain.text', first);
            });
        });
    });
});
