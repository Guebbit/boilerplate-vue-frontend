/// <reference types="cypress" />

/**
 * Demo-dataset access that names a PROPERTY rather than a record.
 *
 * The specs run against whichever backend the profile supplied, and an id or a title is that
 * backend's private choice — `Id` is deliberately format-free in the shared contract, so a spec
 * naming one has adopted a constraint the contract refused to make. Three ways out, and the
 * choice between them is about what the spec is for:
 *
 * - `cy.subjectId()` ASKS the backend which row fills a named guarantee (`./scenario.ts`). The
 *   backend PROMISES the name; nothing here guesses at a row.
 * - `cy.accountInRole()` FINDS a person, by asking the API who a seeded login is.
 * - `cy.createNote()` and the other `create*` commands MAKE one. For specs asserting a RULE:
 *   creating the row tests the transition, where a pre-made fixture only tests a tableau.
 */

import type { E2ERole } from '../scenario-description';
import { seedAccount } from './scenario';
import { asStub } from '../stub';
import { sinkEndpoint } from './integrator';

/**
 * The slice of Cypress' undocumented, internal `state()` API this file reads: the currently
 * running Mocha test, for a per-test-unique id. Not part of the public `Cypress` type, so the
 * access goes through `asStub` rather than a bare `as` — the repo's one sanctioned seam for a
 * value that cannot structurally satisfy the framework type it stands in for.
 */
interface CypressWithRunnableState {
    state: (key: 'runnable') => { id: string };
}

/**
 * The `WebhookSubscription` fields the a11y sweep reads. Structural rather than imported
 * from `@api`: `tsconfig.cypress.json` is a composite project that does not claim `contracts/`.
 */
interface WebhookSubscriptionLike {
    id: string;
    url: string;
    eventTypes: string[];
}

/** The `Note` field a spec reads off a row it created (structural, like {@link WebhookSubscriptionLike}). */
interface NoteLike {
    id: string;
}

/** The `ApiKey` fields the a11y sweep reads (structural, like {@link WebhookSubscriptionLike}). */
interface ApiKeyLike {
    id: string;
    name: string;
    publicPrefix: string;
    permissions: string[];
    secret: string;
}

/** Adds this file's fixture commands to Cypress's `Chainable` type. */
declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace -- Cypress's own typing contract: custom commands merge into its global namespace
    namespace Cypress {
        interface Chainable {
            /**
             * The seeded account `cy.loginAs(role)` signs in as, as the API serialises it.
             *
             * A page addressed by a user's id — `/en/users/{id}` and its edit form — needs one,
             * and the id is the backend's to choose. `cy.account()` answers WHO to sign in as and
             * this answers WHAT the API calls them, by asking `GET /account` with their own
             * credentials — so a subject is named without a record being named.
             *
             * @param role - which seeded account
             */
            accountInRole(role: E2ERole): Chainable<{ id: string; email: string }>;

            /**
             * One authenticated API call as a seeded account, made from Node, yielding the
             * envelope's `data` (null for a body-less answer).
             *
             * For arranging STATE before the page is opened: emptying a cart, unsaving a wishlist
             * line. Going through the API keeps the browser's own session and refresh cookie
             * untouched, and makes the starting state exact rather than assumed.
             *
             * @param role - whose credentials the call is made with
             * @param method - the HTTP verb
             * @param path - the API path, without the origin
             * @param body - JSON body, when the endpoint takes one
             */
            apiAs<T = unknown>(
                role: E2ERole,
                method: string,
                path: string,
                body?: Record<string, unknown>
            ): Chainable<T | null>;

            /**
             * Creates a webhook subscription as admin, server-side, and yields it as the API
             * serialised it — the webhooks module has no seeded demo fixture to look one up from,
             * so a page addressed by a subscription's id (its detail/edit routes, and a deep-linked
             * delivery-log filter) needs one made rather than found.
             *
             * @param overrides - fields to send instead of, or beside, the defaults
             */
            createWebhookSubscription(
                overrides?: Record<string, unknown>
            ): Chainable<WebhookSubscriptionLike>;

            /**
             * Mints a machine-to-machine credential as admin, server-side, and yields it as the
             * API serialised it (secret included) — the api-keys module has no seeded demo
             * fixture, so a page exercising an existing credential's row needs one minted rather
             * than found.
             *
             * @param overrides - fields to send instead of, or beside, the defaults
             */
            mintApiKey(overrides?: Record<string, unknown>): Chainable<ApiKeyLike>;

            /**
             * Creates a `note` as admin, server-side, and yields it as the API serialised it.
             * The `note` module is the one translatable subject every tier ships, so a spec
             * that needs "an entity with a translations screen" makes one rather than finding a
             * product the core cut does not have. `GET /notes` lists only the caller's own
             * rows, so a seeded row is not something to look up.
             *
             * @param overrides - fields to send instead of, or beside, the defaults
             */
            createNote(overrides?: Record<string, unknown>): Chainable<NoteLike>;

            /**
             * Gives a note translation rows, written through the door the translations screen
             * itself uses. The screen opens one tab per existing row, so a spec that wants a
             * language to edit, or a sweep that wants an open panel, seeds it first.
             *
             * @param id - the note's id
             * @param titles - the translated title per locale tag
             */
            seedNoteTranslations(id: string, titles: Record<string, string>): Chainable<unknown>;
        }
    }
}

/*
 * Writes go through a Node-side task rather than `cy.request`, for the reason the `deviceLogin`
 * task already exists: the app holds its access token in a Pinia store, so a browser-side admin
 * call would have to log in again and leave a refresh cookie behind — which the sessions specs
 * count and the analytics spec attributes.
 */
const apiAs = <T>(role: E2ERole, path: string, method: string, body?: Record<string, unknown>) =>
    cy.env(['apiUrl']).then(({ apiUrl }) =>
        cy.task<T>('adminApi', {
            apiUrl: String(apiUrl),
            path,
            method,
            body,
            ...seedAccount(role)
        })
    );

/** The overwhelmingly common case: provisioning needs the account that holds every key. */
const adminApi = <T>(path: string, method: string, body?: Record<string, unknown>) =>
    apiAs<T>('admin', path, method, body);

Cypress.Commands.add(
    'apiAs',
    <T>(role: E2ERole, method: string, path: string, body?: Record<string, unknown>) =>
        apiAs<T>(role, path, method, body)
);

Cypress.Commands.add('accountInRole', (role: E2ERole) =>
    apiAs<{ id: string; email: string }>(role, '/account', 'GET').then((account) => {
        if (!account)
            throw new Error(
                `accountInRole: GET /account answered no body for the "${role}" account`
            );
        return account;
    })
);

Cypress.Commands.add('createWebhookSubscription', (overrides: Record<string, unknown> = {}) =>
    /**
     * A unique path on the seeded sink's origin: the SSRF guard exempts that origin, so the
     * subscription never needs public DNS. `overrides` still wins.
     */
    sinkEndpoint(`/hook-${asStub<CypressWithRunnableState>(Cypress).state('runnable').id}`).then(
        (url) =>
            adminApi<WebhookSubscriptionLike>('/webhooks/subscriptions', 'POST', {
                url,
                eventTypes: ['user.updated'],
                ...overrides
            })
    )
);

Cypress.Commands.add('createNote', (overrides: Record<string, unknown> = {}) =>
    adminApi<NoteLike>('/notes', 'POST', {
        // Unique per test, so a title assertion cannot pass on a row some other case created.
        title: `e2e ${asStub<CypressWithRunnableState>(Cypress).state('runnable').id}`,
        body: 'Created by an end-to-end spec.',
        ...overrides
    })
);

Cypress.Commands.add('seedNoteTranslations', (id: string, titles: Record<string, string>) =>
    adminApi(
        `/locales/translations/note/${id}`,
        'PATCH',
        Object.fromEntries(
            Object.entries(titles).map(([tag, title]) => [
                tag,
                { fields: { title }, origin: 'human' }
            ])
        )
    )
);

Cypress.Commands.add('mintApiKey', (overrides: Record<string, unknown> = {}) =>
    adminApi<ApiKeyLike>('/api-keys', 'POST', {
        /**
         * Unique per test; `display:Locale` is a real declared tenant key — an invented
         * string, or a rule the minter lacks, is a 422, mint's own floor.
         */
        name: `e2e ${asStub<CypressWithRunnableState>(Cypress).state('runnable').id}`,
        permissions: ['display:Locale'],
        // Every key expires, at most a year ahead — the mint refuses a request without one.
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        ...overrides
    })
);
