/// <reference types="cypress" />

/**
 * Demo-dataset access that names a PROPERTY rather than a record.
 *
 * The specs run against whichever backend the profile supplied, and an id or a title is that
 * backend's private choice — `Id` is deliberately format-free in the shared contract, so a spec
 * naming one has adopted a constraint the contract refused to make. Two ways out, and the
 * choice between them is about what the spec is for:
 *
 * - `cy.subjectId()` ASKS the backend which row fills a named guarantee (`./scenario.ts`). The
 *   backend PROMISES the name; nothing here guesses at a row.
 * - `cy.createNote()` MAKES one. For specs asserting a RULE: creating the row tests the
 *   transition, where a pre-made fixture only tests a tableau.
 */

import type { E2ERole } from '../scenario-description';
import { adminKeyFor } from './scenario';
import { asStub } from '../stub';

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
 * The `Note` field a spec reads off a row it created. Structural rather than imported from
 * `@api`: `tsconfig.cypress.json` is a composite project that does not claim `contracts/`.
 */
interface NoteLike {
    id: string;
}

/** Adds this file's fixture commands to Cypress's `Chainable` type. */
declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace -- Cypress's own typing contract: custom commands merge into its global namespace
    namespace Cypress {
        interface Chainable {
            /**
             * One authenticated API call with the admin key, made from Node, yielding the
             * envelope's `data` (null for a body-less answer).
             *
             * For arranging STATE before the page is opened. Going through the API keeps the
             * browser's own session untouched, and makes the starting state exact rather than
             * assumed.
             *
             * @param role - whose credentials the call is made with; `admin`, the only one this tier has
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
             * Creates a `note` as the admin key, server-side, and yields it as the API
             * serialised it. The `note` module is the one module every tier ships, so a spec
             * that needs a record makes one rather than looking a seeded row up.
             *
             * @param overrides - fields to send instead of, or beside, the defaults
             */
            createNote(overrides?: Record<string, unknown>): Chainable<NoteLike>;
        }
    }
}

/*
 * Writes go through a Node-side task rather than `cy.request`: the app keeps its key in the
 * tab's `sessionStorage`, so a browser-side call would have to read it back out of the page.
 */
const apiAs = <T>(role: E2ERole, path: string, method: string, body?: Record<string, unknown>) =>
    cy.env(['apiUrl']).then(({ apiUrl }) =>
        cy.task<T>('adminApi', {
            apiUrl: String(apiUrl),
            path,
            method,
            body,
            adminKey: adminKeyFor(role)
        })
    );

Cypress.Commands.add(
    'apiAs',
    <T>(role: E2ERole, method: string, path: string, body?: Record<string, unknown>) =>
        apiAs<T>(role, path, method, body)
);

Cypress.Commands.add('createNote', (overrides: Record<string, unknown> = {}) =>
    apiAs<NoteLike>('admin', '/notes', 'POST', {
        // Unique per test, so a title assertion cannot pass on a row some other case created.
        title: `e2e ${asStub<CypressWithRunnableState>(Cypress).state('runnable').id}`,
        body: 'Created by an end-to-end spec.',
        ...overrides
    })
);
