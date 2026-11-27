/// <reference types="cypress" />

/**
 * Demo-dataset access that names a PROPERTY rather than a record.
 *
 * The specs run against whichever backend the profile supplied, and an id or a title is that
 * backend's private choice — `Id` is deliberately format-free in the shared contract, so a spec
 * naming one has adopted a constraint the contract refused to make. Three ways out, and the
 * choice between them is about what the spec is for:
 *
 * - `cy.subjectId()` ASKS the backend which row fills a named guarantee (`./scenario.ts`), and
 *   `cy.subjectProduct()` fetches that row. For specs that need a product or an order in a
 *   particular state — a detail page to audit, an out-of-stock badge to see. The backend PROMISES
 *   the name; nothing here guesses at a row.
 * - `cy.accountInRole()` FINDS a person, by asking the API who a seeded login is.
 * - `cy.createProduct()` / `cy.softDeleteProduct()` / `cy.deactivateProduct()` MAKE one. For specs
 *   asserting a visibility RULE: creating the row and hiding it tests the transition, where a
 *   pre-hidden fixture only tests a tableau.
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
 * The `Product` fields anything here reads: an id to visit, a title and a price to assert on, and
 * the categories and tags the storefront's facet chips count.
 *
 * Structural rather than imported from `@api`: `tsconfig.cypress.json` is a composite project
 * that does not claim `contracts/`.
 */
interface ProductLike {
    id: string;
    title: string;
    price: string;
    categories?: string[];
    tags?: string[];
}

/**
 * The `Order` fields a spec reads off a guarantee — its id, its status, and the first line's
 * product title. Structural for the same reason {@link ProductLike} is.
 */
interface OrderLike {
    id: string;
    email?: string;
    status: string;
    items: { product: { title: string } }[];
}

/**
 * The `WebhookSubscription` fields the a11y sweep reads. Structural for the same reason
 * {@link ProductLike} is — `tsconfig.cypress.json` does not claim `contracts/`.
 */
interface WebhookSubscriptionLike {
    id: string;
    url: string;
    eventTypes: string[];
}

/** The `Example` field a spec reads off a row it created (structural, like {@link ProductLike}). */
interface ExampleLike {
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

/*
 * `publicProducts()` reads the PUBLIC list: no login, no admin token, and nothing that could
 * disturb the session or analytics state a spec is measuring. `pageSize` is the contract maximum
 * (`shared/contracts/openapi.root.yaml`'s `PageSize.maximum`) — a backend seeds more rows than
 * that in total, which is what the walk below exists for rather than assuming one request is the
 * whole catalogue. Its readers need the WHOLE list: a facet count, and a title-to-id map.
 */
const PUBLIC_PAGE_SIZE = 100;

/** Adds this file's fixture commands to Cypress's `Chainable` type. */
declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace -- Cypress's own typing contract: custom commands merge into its global namespace
    namespace Cypress {
        interface Chainable {
            /**
             * The catalogue row behind a `product.*` guarantee, as the public API serves it.
             *
             * `cy.subjectId()` answers the id; this is for the two specs that also need the row —
             * a title to assert against, a price to read. The PUBLIC endpoint, so it covers the
             * buyable guarantees (`product.inStock`, `product.rich`, `product.outOfStock`) and
             * not the hidden ones, which by definition no anonymous request can fetch.
             *
             * @param name - a `product.*` guarantee name
             */
            subjectProduct(name: string): Chainable<ProductLike>;

            /**
             * Every product an anonymous visitor may see, as the API lists them.
             *
             * The answer to "how many of these should the page show" and "what should this facet
             * chip count", derived rather than counted by hand — so the assertion keeps holding
             * when the dataset grows or the backend changes.
             */
            publicProducts(): Chainable<ProductLike[]>;

            /**
             * The order behind an `order.*` guarantee, as the admin reads it.
             *
             * `cy.subjectId()` answers the id; this is for the spec that also needs a line off the
             * order — the product title to look for once "buy again" has refilled the cart, which
             * is what separates "reorder put THIS back" from "the cart was not empty". Read as the
             * owner, orders being per-caller.
             *
             * @param name - an `order.*` guarantee name
             */
            subjectOrder(name: string): Chainable<OrderLike>;

            /**
             * Clicks the storefront's category chip that narrows the list to a `product.*`
             * guarantee — the category of that product holding the fewest visible products.
             *
             * The chip reads `<category> (<count>)`, and both halves are the backend's data: a
             * spec typing `food (1)` has copied a seed choice into itself, and breaks when the
             * seed grows. Derived here from the same public list the chip counts, so the click
             * keeps landing on the narrowest shelf that still holds the subject.
             *
             * Run on `/en/products`, after the list has loaded. Yields the product cards once the list has narrowed.
             *
             * @param name - a `product.*` guarantee name whose categories the chip is drawn from
             */
            filterByNarrowestCategoryOf(name: string): Chainable<JQuery>;

            /**
             * Opens a facet group on the products list, so a chip past the first few can be
             * clicked. A group short enough to show every chip has no button, and one already
             * open is left alone.
             *
             * Run on `/en/products`; waits for the facets to land.
             *
             * @param group - which facet group to open
             */
            showEveryFacet(group: 'categories' | 'tags'): Chainable<JQuery>;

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
             * Creates a product as admin, server-side, and yields it as the API serialised it.
             *
             * Defaults to the minimal body the contract requires, so the created row is also the
             * barebones serialisation shape unless the caller says otherwise.
             *
             * @param overrides - fields to send instead of, or beside, the defaults
             */
            createProduct(overrides?: Record<string, unknown>): Chainable<ProductLike>;

            /**
             * Soft-deletes a product as admin — `DELETE /products/{id}`, which sets `deletedAt`.
             *
             * @param id - the product to hide
             */
            softDeleteProduct(id: string): Chainable<null>;

            /**
             * Marks a product inactive as admin — soft-delete's independent twin.
             *
             * @param id - the product to unpublish
             */
            deactivateProduct(product: ProductLike): Chainable<null>;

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
             * Creates an `example` as admin, server-side, and yields it as the API serialised it.
             * The `example` module is the one translatable subject every tier ships, so a spec
             * that needs "an entity with a translations screen" makes one rather than finding a
             * product the core cut does not have. `GET /examples` lists only the caller's own
             * rows, so a seeded row is not something to look up.
             *
             * @param overrides - fields to send instead of, or beside, the defaults
             */
            createExample(overrides?: Record<string, unknown>): Chainable<ExampleLike>;

            /**
             * Gives an example translation rows, written through the door the translations screen
             * itself uses. The screen opens one tab per existing row, so a spec that wants a
             * language to edit, or a sweep that wants an open panel, seeds it first.
             *
             * @param id - the example's id
             * @param titles - the translated title per locale tag
             */
            seedExampleTranslations(id: string, titles: Record<string, string>): Chainable<unknown>;
        }
    }
}

/** One page of the public catalogue, plus how many pages exist in total. */
const publicProductsPage = (
    apiUrl: string,
    page: number
): Cypress.Chainable<{ items: ProductLike[]; totalPages: number }> =>
    cy
        .request(`${apiUrl}/products?pageSize=${String(PUBLIC_PAGE_SIZE)}&page=${String(page)}`)
        .then((response) => {
            const { items, meta } = response.body as {
                items: ProductLike[];
                meta: { totalPages: number };
            };
            return { items, totalPages: meta.totalPages };
        });

/**
 * Walks every page from `page` onward, accumulating into `gathered` — one request per page is
 * the cost of a catalogue larger than the contract's single-page maximum.
 */
const walkPublicProducts = (
    apiUrl: string,
    page: number,
    gathered: ProductLike[]
): Cypress.Chainable<ProductLike[]> =>
    publicProductsPage(apiUrl, page).then(({ items, totalPages }) => {
        const soFar = [...gathered, ...items];
        return page < totalPages ? walkPublicProducts(apiUrl, page + 1, soFar) : cy.wrap(soFar);
    });

Cypress.Commands.add('publicProducts', () =>
    cy.env(['apiUrl']).then(({ apiUrl }) => walkPublicProducts(String(apiUrl), 1, []))
);

Cypress.Commands.add('subjectProduct', (name: string) =>
    cy
        .subjectId(name)
        .then((id) =>
            cy
                .env(['apiUrl'])
                .then(({ apiUrl }) =>
                    cy
                        .request(`${String(apiUrl)}/products/${id}`)
                        .then((response) => response.body as ProductLike)
                )
        )
);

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

Cypress.Commands.add('createProduct', (overrides: Record<string, unknown> = {}) => {
    /**
     * `title` and `description` are the product's own words, in the default language; `translations`
     * (optional) holds the OTHER languages. A spec that passes no title gets a unique one.
     * `onHand` is not a product field: the create body carries no stock, so an opening count is
     * received right after, through the inventory door, as a real shop does it.
     */
    const { title, onHand, ...rest } = overrides;
    return adminApi<ProductLike>('/products', 'POST', {
        price: '10.00',
        ...rest,
        // Unique per test, so a title assertion cannot pass on a row some other case created.
        title: title ?? `e2e ${asStub<CypressWithRunnableState>(Cypress).state('runnable').id}`
    }).then((product) =>
        typeof onHand === 'number' && onHand > 0
            ? adminApi(`/inventory/levels/${product.id}/receive`, 'POST', {
                  quantity: onHand,
                  note: 'Opening stock'
              }).then(() => product)
            : cy.wrap(product)
    );
});

Cypress.Commands.add('softDeleteProduct', (id: string) =>
    adminApi<null>(`/products/${id}`, 'DELETE')
);

/*
 * `PATCH` merges: unlike the `PUT` this replaced, a body naming only `active` leaves everything
 * else — including every language — exactly as it was.
 */
Cypress.Commands.add('deactivateProduct', (product: ProductLike) =>
    adminApi<null>(`/products/${product.id}`, 'PATCH', { active: false })
);

Cypress.Commands.add('subjectOrder', (name: string) =>
    cy.subjectId(name).then((id) => adminApi<OrderLike>(`/orders/${id}`, 'GET'))
);

Cypress.Commands.add(
    'apiAs',
    <T>(role: E2ERole, method: string, path: string, body?: Record<string, unknown>) =>
        apiAs<T>(role, path, method, body)
);

Cypress.Commands.add('showEveryFacet', (group: 'categories' | 'tags') =>
    cy.get('[data-test=facet-chips]').then(($facets) => {
        const toggle = $facets.find(`[data-test=facet-show-all-${group}][aria-expanded=false]`);
        if (toggle.length > 0) cy.wrap(toggle).click();
    })
);

Cypress.Commands.add('filterByNarrowestCategoryOf', (name: string) =>
    cy.subjectProduct(name).then((product) =>
        cy.publicProducts().then((products) => {
            const shelves = (product.categories ?? []).map((category) => ({
                category,
                count: products.filter((other) => other.categories?.includes(category)).length
            }));
            const [narrowest] = shelves.toSorted((first, second) => first.count - second.count);
            if (!narrowest) throw new Error(`${name} has no category to filter by`);
            cy.showEveryFacet('categories');
            cy.get('[data-test=category-chip]')
                .contains(`${narrowest.category} (${String(narrowest.count)})`)
                .click();
            /**
             * The filter is a request: until the list shrinks to the chip's own count, the
             * unfiltered one is still on screen and a click would land on the wrong card.
             */
            return cy.get('[data-test=product-card]').should('have.length', narrowest.count);
        })
    )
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

Cypress.Commands.add('createExample', (overrides: Record<string, unknown> = {}) =>
    adminApi<ExampleLike>('/examples', 'POST', {
        // Unique per test, so a title assertion cannot pass on a row some other case created.
        title: `e2e ${asStub<CypressWithRunnableState>(Cypress).state('runnable').id}`,
        body: 'Created by an end-to-end spec.',
        ...overrides
    })
);

Cypress.Commands.add('seedExampleTranslations', (id: string, titles: Record<string, string>) =>
    adminApi(
        `/locales/translations/example/${id}`,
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
         * string, or the ungranted `products.read`, is a 422, mint's own floor.
         */
        name: `e2e ${asStub<CypressWithRunnableState>(Cypress).state('runnable').id}`,
        permissions: ['display:Locale'],
        // Every key expires, at most a year ahead — the mint refuses a request without one.
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        ...overrides
    })
);
