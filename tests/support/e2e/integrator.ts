/// <reference types="cypress" />

import { eventually } from './steps';
import { signatureVerifies, webhooksReceived, type ReceivedWebhook } from './harness';

/**
 * Steps the integrator journeys (IN1–IN8b) walk the same way: finding the seeded webhook
 * receiver, publishing a note to make an event, and reading the delivery log and the receiver back
 * as data.
 *
 * Plain functions over `cy`, like `steps.ts`, and kept apart from it: these name the webhooks
 * module's own vocabulary. Imports `harness.ts` and `steps.ts` only — never `scenario.ts`, whose
 * second copy in a spec file goes stale (see `cy.accountOf`).
 */

/** The `WebhookSubscription` fields these journeys read. Structural: `contracts/` is not in this project. */
export interface SubscriptionRow {
    id: string;
    url: string;
    description?: string;
    enabled: boolean;
    eventTypes: string[];
    secretIds: string[];
}

/** The `WebhookDelivery` fields these journeys read. */
export interface DeliveryRow {
    id: string;
    /** The event's id, which the receiver sees as `webhook-id`. */
    eventId: string;
    subscriptionId: string;
    eventType: string;
    /** The record the event is ordered by: the note itself, the order for an order event. */
    subjectId?: string;
    status: string;
    attempt: number;
    error?: string;
    responseCode?: number;
}

/** The description the backend's seed gives the receiver subscription (`<paired-backend>/scenarios/webhooks.ts`). */
const SEEDED_RECEIVER_DESCRIPTION = 'Demo sink (webhook-tester)';

/**
 * The shop's demo receiver (`webhook-tester` on live, the Cypress-hosted sink on demo), whose
 * signing secret the backend publishes as a fixed demo value. Found by the description the seed
 * gives it, because it is an ordinary `https://` subscription like any a journey makes. Refused if
 * there is not exactly one.
 *
 * @returns a chain yielding the subscription
 */
export const seededSubscription = (): Cypress.Chainable<SubscriptionRow> =>
    cy
        .apiAs<{ items: SubscriptionRow[] }>('admin', 'GET', '/webhooks/subscriptions')
        .then((page) => {
            const receivers = (page?.items ?? []).filter(
                (subscription) => subscription.description === SEEDED_RECEIVER_DESCRIPTION
            );
            expect(
                receivers,
                'one subscription described as the demo receiver (is NODE_WEBHOOK_DEMO_SINK_URL set on the backend?)'
            ).to.have.length(1);
            return receivers[0];
        });

/**
 * An address on the seeded receiver's own origin: the one origin the SSRF guard exempts, so a
 * subscription can point there and no spec reaches public DNS. Every webhook the e2e suite makes
 * goes through this. Keep `path` free of the word `dead`, which the sink answers with a 503.
 *
 * @param path - the path to subscribe to, leading slash included, unique per subscription
 * @returns a chain yielding the full URL
 */
export const sinkEndpoint = (path: string): Cypress.Chainable<string> =>
    seededSubscription().then((seeded) => `${new URL(seeded.url).origin}${path}`);

/**
 * Switches a subscription on or off from its detail page, and waits for the notice. Switching off
 * asks first (nothing is sent while it is paused); switching on does not.
 *
 * @param subscriptionId - which subscription
 * @param url - the address the page must show, so the right record is open
 * @param enabled - the state to leave it in
 */
export const setEnabledOnTheDetailPage = (
    subscriptionId: string,
    url: string,
    enabled: boolean
): void => {
    cy.visit(`/en/webhooks/subscriptions/${subscriptionId}`);
    cy.contains(url).should('exist');
    if (enabled) {
        cy.get('[data-test=webhook-enable]').click();
        cy.contains('Subscription enabled').should('exist');
        return;
    }
    cy.get('[data-test=webhook-disable]').click();
    cy.get('[data-test=app-dialog-confirm]').click();
    cy.contains('Subscription paused').should('exist');
};

/**
 * Counter that keeps the titles of the notes one spec publishes apart.
 */
let publishedCount = 0;

/**
 * Publishes one note as the admin and yields its id: the one public event every tier emits
 * (`note.published`, which a manager may subscribe to as well). The webhook is announced through
 * the outbox, not inside the publish request, so a spec waits for the delivery row.
 *
 * @param title - the note's title, unique per call when omitted
 * @returns a chain yielding the new note's id
 */
export const publishNote = (
    title = `Webhook note ${String(Date.now())}-${String(++publishedCount)}`
): Cypress.Chainable<string> =>
    cy.createNote({ title }).then((note) => {
        cy.apiAs('admin', 'POST', `/notes/${note.id}/publish`);
        return cy.wrap(note.id, { log: false });
    });

/**
 * One subscription's rows in the delivery log, newest first, as the admin API serves them.
 *
 * @param subscriptionId - whose rows
 * @returns a chain yielding every row, up to one page of the contract's largest size
 */
export const deliveriesOf = (subscriptionId: string): Cypress.Chainable<DeliveryRow[]> =>
    cy
        .apiAs<{ items: DeliveryRow[] }>(
            'admin',
            'GET',
            `/webhooks/deliveries?subscriptionId=${subscriptionId}&pageSize=100`
        )
        .then((page) => page?.items ?? []);

/**
 * Waits for the delivery row of one record's event and yields it. The backend writes it through
 * an event rather than inside the request that caused it, and picking the row by its subject means
 * another spec's event, or a retry, can never be taken for this one.
 *
 * @param subscriptionId - whose rows
 * @param subjectId - the record the event is about: the note, or the order for an order event
 * @returns a chain yielding the row whose `subjectId` is `subjectId`
 */
export const newDelivery = (
    subscriptionId: string,
    subjectId: string
): Cypress.Chainable<DeliveryRow> =>
    eventually(
        () => deliveriesOf(subscriptionId),
        (rows) => rows.some((row) => row.subjectId === subjectId),
        `the delivery row for ${subjectId}`
    ).then((rows) => {
        const fresh = rows.find((row) => row.subjectId === subjectId);
        if (!fresh) throw new Error(`newDelivery: no delivery row for ${subjectId}`);
        return fresh;
    });

/**
 * The delivery row's current state, re-read from the API.
 *
 * @param subscriptionId - whose log
 * @param deliveryId - which row
 * @returns a chain yielding the row
 */
export const deliveryNow = (
    subscriptionId: string,
    deliveryId: string
): Cypress.Chainable<DeliveryRow> =>
    deliveriesOf(subscriptionId).then((rows) => {
        const row = rows.find((candidate) => candidate.id === deliveryId);
        if (!row) throw new Error(`deliveryNow: delivery ${deliveryId} is not in the log`);
        return row;
    });

/**
 * Waits for the receiver to have captured at least `count` webhooks, and yields them all.
 *
 * @param receiverUrl - the subscription's URL, which names the receiver's session
 * @param count - how many must have arrived
 * @returns a chain yielding what arrived, oldest first
 */
export const receivedAtLeast = (
    receiverUrl: string,
    count: number
): Cypress.Chainable<ReceivedWebhook[]> =>
    eventually(
        () => webhooksReceived(receiverUrl),
        (received) => received.length >= count,
        `at least ${String(count)} webhooks at ${receiverUrl}`
    );

/**
 * What a captured webhook says it is about: the `type` and the event's `data` (the ids a family
 * names: `noteId`, `orderId`).
 *
 * @param received - one captured request
 */
export const eventOf = (
    received: ReceivedWebhook
): { type: string; data: Record<string, unknown> } => {
    const body = JSON.parse(received.body) as { type: string; data: Record<string, unknown> };
    return { type: body.type, data: body.data };
};

/**
 * Asserts which of two secrets a captured webhook verifies under.
 *
 * @param received - one captured request
 * @param secrets - the old and the new `whsec_…` secret, and whether each should verify
 */
export const expectVerifiesUnder = (
    received: ReceivedWebhook,
    secrets: { secret: string; verifies: boolean }[]
): void => {
    for (const { secret, verifies } of secrets)
        signatureVerifies(received, secret).then((verified) => {
            expect(verified, `${received.headers['webhook-signature']} under ${secret}`).to.equal(
                verifies
            );
        });
};

/**
 * The newest of what a receiver captured.
 *
 * @param received - what arrived, oldest first
 * @throws {Error} when nothing arrived
 */
export const latestOf = (received: ReceivedWebhook[]): ReceivedWebhook => {
    const latest = received.at(-1);
    if (!latest) throw new Error('latestOf: the receiver captured nothing');
    return latest;
};

/**
 * A moment in the future, spelled the way a `datetime-local` input takes it: the browser's own
 * wall-clock digits, since the form reads them back as local time.
 *
 * @param fromNowMs - how far ahead, in milliseconds
 * @returns `YYYY-MM-DDTHH:mm`
 */
export const datetimeLocalIn = (fromNowMs: number): string => {
    const offsetMs = new Date().getTimezoneOffset() * 60_000;
    return new Date(Date.now() + fromNowMs - offsetMs).toISOString().slice(0, 16);
};

/** The retry ladder's waits, in the order the attempts fail (`<paired-backend>/src/modules/webhooks/domain/backoff.ts`). */
export const LADDER_MS = [5000, 5 * 60_000, 30 * 60_000, 2 * 3_600_000, 10 * 3_600_000];

/** The failure streak must be this old before the auto-disable counts (`WEBHOOK_MIN_FAILING_MS`). */
export const THREE_DAYS_MS = 3 * 24 * 3_600_000;

/** What the specs read of a subscription. */
export interface SubscriptionState {
    id: string;
    url: string;
    enabled: boolean;
    consecutiveFailures: number;
    disabledAt?: string;
}

/**
 * The subscription as the admin API lists it now (there is no read by id: the list carries the
 * failure count and the switch-off time).
 *
 * @param subscriptionId - which subscription
 * @returns a chain yielding its state
 */
export const stateOf = (subscriptionId: string): Cypress.Chainable<SubscriptionState> =>
    cy
        .apiAs<{ items: SubscriptionState[] }>(
            'admin',
            'GET',
            '/webhooks/subscriptions?pageSize=100'
        )
        .then((page) => {
            const found = page?.items.find((candidate) => candidate.id === subscriptionId);
            if (!found) throw new Error(`stateOf: no subscription ${subscriptionId} in the list`);
            return found;
        });

/**
 * Publishes `count` notes, so the subscription is told `count` times, and waits until every row is
 * in the log.
 *
 * @param subscriptionId - the subscription that must hold `count` more rows
 * @param count - how many notes to publish
 * @returns a chain yielding the new rows' ids
 */
export const publishNotes = (subscriptionId: string, count: number): Cypress.Chainable<string[]> =>
    deliveriesOf(subscriptionId).then((before) => {
        const known = new Set(before.map((row) => row.id));
        for (let published = 0; published < count; published++) publishNote();
        return eventually(
            () => deliveriesOf(subscriptionId),
            (rows) => rows.filter((row) => !known.has(row.id)).length >= count,
            `${String(count)} new delivery rows for ${subscriptionId}`
        ).then((rows) => rows.filter((row) => !known.has(row.id)).map((row) => row.id));
    });

/**
 * Walks every row of the subscription down the whole ladder: the sweep sends the attempt, the
 * clock passes the wait, the sweep sends the next, until the sixth attempt fails and the row is
 * exhausted. Rows made together climb together.
 */
export const walkTheLadder = (): void => {
    cy.runJob('sweep-webhook-retries');
    for (const wait of LADDER_MS) {
        cy.travel(wait + 1000);
        cy.runJob('sweep-webhook-retries');
    }
};

/**
 * Asserts the given rows ended on the last rung.
 *
 * @param subscriptionId - whose log
 * @param rowIds - the rows to check
 */
export const expectExhausted = (subscriptionId: string, rowIds: string[]): void => {
    deliveriesOf(subscriptionId).then((rows) => {
        for (const id of rowIds) {
            const row = rows.find((candidate) => candidate.id === id);
            expect(row?.status, `row ${id}`).to.equal('exhausted');
            expect(row?.attempt, `row ${id} attempts`).to.equal(LADDER_MS.length + 1);
        }
    });
};
