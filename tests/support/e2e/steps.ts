/// <reference types="cypress" />

import { parse } from 'content-disposition';
import { cents } from '../../../scripts/e2e/cents';
import { mailAbout } from '../../../scripts/e2e/mail-filters';
import type { MailedEmail } from '../../../scripts/e2e/mail-message';
import type { E2ERole } from '../scenario-description';
import { requestAsDevice, type Device, type DeviceResponse } from './harness';

export { cents, sumCents } from '../../../scripts/e2e/cents';

/**
 * Steps several journeys walk the same way: putting a seeded product in the cart through the
 * storefront, filling the address dialog, and reading money off the screen.
 *
 * Plain functions over `cy`, not commands: they name no state of their own, and a journey reads
 * `addToCart('product.rich')` where a command would hide that the storefront is being driven. A
 * story's own steps stay in its spec; only what two stories do identically lands here.
 */

/**
 * The cents an element shows.
 *
 * @param selector - a `data-test` selector for one money element
 */
export const centsOf = (selector: string): Cypress.Chainable<number> =>
    cy.get(selector).invoke('text').then(cents);

/**
 * Waits until an element's money, read in cents, satisfies `check` — retried, unlike
 * {@link centsOf}, which reads once. For a total that moves after a click the page debounces.
 *
 * @param selector - a `data-test` selector for one money element
 * @param check - an assertion over the cents; it throws (an `expect`) while the page is not there yet
 */
export const shouldShowCents = (selector: string, check: (amount: number) => void): void => {
    cy.get(selector).should(($element) => {
        check(cents($element.text()));
    });
};

/**
 * From the storefront's list, opens the card of a seeded product — by the link's own address, so
 * no title is copied into the spec. The list must already show it (filter first).
 *
 * @param name - a `product.*` guarantee name
 */
export const openProductCard = (name: string): Cypress.Chainable<JQuery> =>
    cy
        .subjectId(name)
        .then((id) => cy.get(`[data-test=product-card-link][href$="/${id}"]`).click());

/**
 * From the storefront's list, narrows it by typing a seeded product's own title into the search
 * box, then opens its card. The title is read from the API, never written into the spec.
 *
 * @param name - a `product.*` guarantee name
 */
export const searchAndOpenProduct = (name: string): Cypress.Chainable<JQuery> =>
    cy.subjectProduct(name).then(({ title }) => {
        cy.get('[data-test=filter-text] input').clear();
        // Enter submits the search form — the box filters only on submit.
        cy.get('[data-test=filter-text] input').type(`${title}{enter}`);
        return openProductCard(name);
    });

/**
 * On an order page whose fulfillment card offers "Ship items", ships everything that remains in
 * one shipment: opens the dialog, types the tracking code when there is one, and submits.
 *
 * The dialog starts at every line's remaining quantity, so this is the single-shipment door the
 * old one-click button was. A tracked method keeps the submit shut until a code is typed.
 *
 * @param trackingCode - the carrier's handle; omit for an untracked method
 */
export const shipTheOpenGroup = (trackingCode?: string): void => {
    cy.get('[data-test=open-ship]').first().click();
    if (trackingCode) cy.get('[data-test=ship-tracking-code] input').type(trackingCode);
    cy.get('[data-test=ship-submit]').should('not.be.disabled').click();
    cy.get('[data-test=ship-items-dialog]').should('not.exist');
};

/**
 * How many times {@link addOpenProductToCart} has run, so each call names its own alias.
 */
let addToCartCalls = 0;

/**
 * On a product page, adds it to the cart and waits for the API to have taken it — the request is
 * the signal, since the toast is copy and the cart's own count is a second read.
 *
 * Every call gets its own alias: a re-registered alias keeps its old routes, and `cy.wait` then
 * yields the first COMPLETED request among all of them — an earlier add's answer, not this one's.
 */
export const addOpenProductToCart = (): Cypress.Chainable<unknown> => {
    addToCartCalls += 1;
    const alias = `addToCart${String(addToCartCalls)}`;
    cy.intercept('POST', '**/cart/items').as(alias);
    cy.get('[data-test=add-to-cart]').click();
    return cy.wait(`@${alias}`).its('response.statusCode').should('be.within', 200, 299);
};

/**
 * Makes one audit incident: a sign-in refused for a wrong password, as the demo customer.
 *
 * The operator's trail lists incidents only (a refused sign-in is one, a successful one is not),
 * so a journey that reads that trail starts by making something for it to show. A plain request,
 * not the login form: the story under test is not this sign-in.
 */
export const refuseALogin = (): void => {
    cy.accountOf('user').then(({ email }) => {
        cy.env(['apiUrl']).then(({ apiUrl }) => {
            cy.request({
                method: 'POST',
                url: `${String(apiUrl)}/account/login`,
                body: { email, password: 'Definitely_Wrong1!' },
                failOnStatusCode: false
            });
        });
    });
};

/**
 * Fills the address dialog's inputs and saves. The country is a `v-autocomplete` over ~249 codes:
 * typed into to filter, then the first option it offers is taken.
 *
 * @param address - the recipient's details; the country is typed as its English name
 */
export const fillAddressDialog = (address: {
    label: string;
    fullName: string;
    street: string;
    zip: string;
    city: string;
    country: string;
}): void => {
    cy.get('[data-test=address-dialog]').within(() => {
        /**
         * The five text inputs come in the form's own order; they carry no `data-test` of their
         * own because the dialog is also the profile's, and its specs address them the same way.
         */
        const values = [address.label, address.fullName, address.street, address.zip, address.city];
        for (const [index, value] of values.entries()) {
            cy.get('input').eq(index).should('not.be.disabled').clear();
            cy.get('input').eq(index).type(value);
        }
        cy.get('[data-test=address-country]').click();
        cy.get('[data-test=address-country]').type(address.country);
    });
    cy.get('.v-overlay-container .v-list-item').first().click();
    cy.get('[data-test=address-save]').click();
};

/**
 * Fills the signup form already on screen and submits it — the half `signUp` shares with a story
 * that reached the form by clicking through to it.
 *
 * @param email - the new account's address
 * @param password - a password that clears the strength rule
 */
export const fillSignupForm = (email: string, password: string): void => {
    cy.get('[type=email]').should('not.be.disabled').clear();
    cy.get('[type=email]').type(email);
    cy.get('[type=password]').eq(0).type(password);
    cy.get('[type=password]').eq(1).type(password);
    // Specifically the required one: the optional analytics checkbox shares the form.
    cy.get('[data-test=signup-terms-accepted] input[type=checkbox]').check();
    cy.get('#signup-page button[type="submit"]').click();
};

/**
 * Creates an account through the signup form and leaves the page on Home, signed in and
 * unverified — `POST /account/signup` sets the session itself.
 *
 * @param email - the new account's address
 * @param password - a password that clears the strength rule
 */
export const signUp = (email: string, password: string): void => {
    cy.visit('/en/signup');
    fillSignupForm(email, password);
    cy.get('#home-page').should('exist');
};

/**
 * Fills in the login form already on screen and submits it, then waits for the redirect that leaves
 * the login page (a click made before it can be overwritten by it).
 *
 * @param email - the account's address
 * @param password - its password
 */
export const submitLoginForm = (email: string, password: string): void => {
    cy.get('[type=email]').should('not.be.disabled').clear();
    cy.get('[type=email]').type(email);
    cy.get('[type=password]').clear();
    cy.get('[type=password]').type(password);
    cy.get('form').submit();
    cy.url().should('not.include', '/login');
};

/**
 * The `localStorage` key the guest cart lives under, and the one its unanswered merge lives under.
 */
export const GUEST_CART_KEY = 'guest-cart';

export const GUEST_MERGE_ATTEMPT_KEY = 'guest-cart-merge-attempt';

/**
 * Signs in through the login form with credentials the seed does not know — an account a journey
 * made itself. `cy.loginAs` covers the seeded ones.
 *
 * @param email - the account's address
 * @param password - its password
 */
export const signInWith = (email: string, password: string): void => {
    cy.visit('/en/login');
    submitLoginForm(email, password);
};

/**
 * Puts a seeded product in the cart the way a shopper does: the products page, the category
 * chip that narrows to it (or, for a product with no category, its own title in the search box),
 * its card, "add to cart". The caller must already be on a page with the app bar.
 *
 * @param name - a `product.*` guarantee name
 */
export const addToCartFromStorefront = (name: string): void => {
    cy.navigateTo('/en/products');
    cy.subjectProduct(name).then((product) => {
        if (product.categories?.length) {
            cy.filterByNarrowestCategoryOf(name);
            openProductCard(name);
        } else searchAndOpenProduct(name);
    });
    addOpenProductToCart();
};

/** The slice of `GET /cart` a checkout names its total from. */
interface CartTotalLike {
    summary: { totalPrice: string; currency: string };
}

/**
 * Places the account's order through the API, naming the total its own cart shows right now:
 * `POST /cart/checkout` requires the total the buyer was shown, so a direct call reads `GET /cart`
 * first, the way the page does.
 *
 * @param role - whose cart is checked out
 * @param body - the rest of the checkout request (address, notes, ...)
 * @returns a chain yielding the new order, or null for a body-less answer
 */
export const checkoutAs = <T = { id: string }>(
    role: E2ERole,
    body: Record<string, unknown> = {}
): Cypress.Chainable<T | null> =>
    cy.apiAs<CartTotalLike>(role, 'GET', '/cart').then((cart) => {
        if (!cart) throw new Error('checkoutAs: the cart answered nothing');
        const { totalPrice, currency } = cart.summary;
        return cy.apiAs<T>(role, 'POST', '/cart/checkout', {
            ...body,
            expectedTotal: { amount: totalPrice, currency }
        });
    });

/**
 * The id at the end of the current address — the order a checkout just landed on.
 *
 * @returns a chain yielding the last path segment
 */
export const idFromLocation = (): Cypress.Chainable<string> =>
    cy.location('pathname').then((path) => String(path.split('/').at(-1)));

/**
 * The order number the order page shows, without its label: the last word of the `order-number`
 * text. Mails and invoices cite this, not the id.
 *
 * @returns a chain yielding the number
 */
export const orderNumberShown = (): Cypress.Chainable<string> =>
    cy
        .get('[data-test=order-number]')
        .invoke('text')
        .then((text) => String(text.trim().split(/\s+/).at(-1)));

/** How many times {@link eventually} reads before it gives up. */
const EVENTUALLY_ATTEMPTS = 20;

/**
 * Reads until `isDone` likes what came back, half a second apart — for a consequence the backend
 * reaches through an event rather than inside the request that caused it (a refund after a
 * cancel). The last read is yielded either way, so the caller's own assertion reports the state
 * it gave up on.
 *
 * @param read - one read of the thing
 * @param isDone - whether the read shows the consequence
 * @param attemptsLeft - how many reads remain, this one included
 */
export const eventually = <T>(
    read: () => Cypress.Chainable<T>,
    isDone: (value: T) => boolean,
    attemptsLeft = EVENTUALLY_ATTEMPTS
): Cypress.Chainable<T> =>
    read().then((value) => {
        if (isDone(value) || attemptsLeft <= 1) return cy.wrap(value, { log: false });
        // eslint-disable-next-line cypress/no-unnecessary-waiting -- the consequence has no event the browser can wait on
        return cy.wait(500).then(() => eventually(read, isDone, attemptsLeft - 1));
    });

/**
 * Waits for the mail a customer got about one order, and yields it: the subject carries
 * `subject` and the body names the order's number. Which template sent it is not asked, since a
 * sender can move between modules.
 *
 * @param role - whose inbox
 * @param orderId - the order the mail is about
 * @param subject - a fragment of the subject, in the language of the mail
 */
export const orderMailTo = (
    role: E2ERole,
    orderId: string,
    subject: string
): Cypress.Chainable<MailedEmail> =>
    cy
        .apiAs<{ orderNumber: string }>(role, 'GET', `/orders/${orderId}`)
        .then((order) =>
            cy
                .accountOf(role)
                .then(({ email }) =>
                    cy.emailTo(email, mailAbout(subject, String(order?.orderNumber)))
                )
        );

/**
 * Whether a mail carries a confirmation link other than `known` — how the spec tells the second
 * mail from the first when both sit in one inbox.
 *
 * @param known - the link already seen
 */
export const carriesAnotherLink =
    (known: string) =>
    (email: MailedEmail): boolean =>
        email.lines?.some(
            (line) => line.startsWith('linkUrl: ') && line !== `linkUrl: ${known}`
        ) === true;

/**
 * The ids of the rows a staff list shows right now, in order — read off each row's "view" link, so
 * no title or email is copied into a spec.
 *
 * @returns a chain yielding the ids
 */
export const listedIds = (): Cypress.Chainable<string[]> =>
    cy.get('body').then(($body) =>
        $body
            .find('[data-test=row-view]')
            .toArray()
            .map((link) => String(link.getAttribute('href')).split('/').at(-1) ?? '')
    );

/**
 * Presses "search" and waits until the list has finished answering. Needs `cy.trackNetwork()`
 * to have been called before the visit.
 */
export const submitSearch = (): void => {
    cy.get('[data-test=search-submit]').click();
    cy.settleNetwork();
};

/**
 * Presses "reset" and waits until the list has finished answering.
 */
export const resetSearch = (): void => {
    cy.get('[data-test=search-reset]').click();
    cy.settleNetwork();
};

/**
 * Solves the human check the page is showing, the way a visitor does: ticks the box and waits for
 * the proof-of-work to finish. Only the antibot run has one to solve (`*.antibot.cy.ts`).
 *
 * The widget is the `altcha` package's custom element, which renders into the light DOM: its box is
 * a plain checkbox, and the element flags itself `data-state="verified"` once the token is ready.
 * The hosting form reads that token on its next submit, so the caller presses its own button after.
 *
 * `force`: the widget draws its own tick (an svg) over the real input, which Cypress reads as the
 * input being covered.
 */
export const solveHumanCheck = (): void => {
    cy.get('[data-test=human-check-altcha] input[type=checkbox]').check({ force: true });
    cy.get('[data-test=human-check-altcha] [data-state=verified]').should('exist');
};

/**
 * A `YYYY-MM-DD` day `days` from now, the format the product form's release-date field takes.
 *
 * @param days - how far ahead; the shop sells a preorder up to one year out
 */
export const releaseDateIn = (days: number): string =>
    new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

/**
 * The editor makes a product through the create form, with a release date when one is given, and
 * lands on its page. The caller is signed in as someone who may create products.
 *
 * @param title - the English title
 * @param releaseDate - a {@link releaseDateIn} value; absent for a product on sale now
 * @returns a chain yielding the new product's id
 */
export const createProductThroughTheForm = (
    title: string,
    releaseDate?: string
): Cypress.Chainable<string> => {
    cy.visit('/en/products/create');
    cy.get('#translation-panel-en [data-test=translation-title-field] input').type(title);
    cy.get('[data-test=product-price-field] input').clear();
    cy.get('[data-test=product-price-field] input').type('19.90');
    if (releaseDate) cy.get('[data-test=product-release-date-field] input').type(releaseDate);
    // A product image: the same fixture the uploads specs use.
    cy.get('input[type=file]').selectFile('tests/e2e/fixtures/sample-image.png', { force: true });
    cy.get('form').first().submit();
    cy.url().should('include', '/products/').and('not.include', '/create');
    return cy
        .location('pathname')
        .then((path) => (path.split('/products/', 2)[1] ?? '').replace(/\/$/, ''));
};

/**
 * The hrefs of the open administration menu, then closes it.
 *
 * @returns a chain yielding the hrefs
 */
export const adminMenuLinks = (): Cypress.Chainable<string[]> => {
    cy.get('[data-test=admin-menu]').click();
    return cy
        .get('[role=menu] a')
        .then(($links) => $links.toArray().map((link) => link.getAttribute('href') ?? ''))
        .then((hrefs) => {
            cy.get('body').type('{esc}');
            return cy.wrap(hrefs, { log: false });
        });
};

/**
 * Follows an address the signed-in role may not use: the router sends the visitor Home with a
 * notice, and the page never renders.
 *
 * @param path - the locale-prefixed address
 */
export const isTurnedBack = (path: string): void => {
    cy.visit(path);
    cy.get('#home-page').should('exist');
    cy.location('pathname').should('equal', '/en');
    cy.get('.v-alert').should('exist');
};

/**
 * One call from a second device that the backend must refuse: asserts the status and, when given,
 * the first error's code.
 *
 * @param device - the device making the call
 * @param method - the HTTP verb
 * @param path - the path after the API base, leading slash included
 * @param body - a JSON body, for the verbs that carry one
 * @param status - the refusal's HTTP status
 * @param code - the `errors[0].code` it must carry
 */
export const refusedWith = (
    device: Device,
    method: string,
    path: string,
    body: Record<string, unknown> | undefined,
    status: number,
    code?: string
): Cypress.Chainable<DeviceResponse> =>
    requestAsDevice(device, method, path, body).then((response) => {
        expect(response.status, `${method} ${path}`).to.equal(status);
        if (code !== undefined)
            expect(
                (response.body as { errors?: { code?: string }[] } | null)?.errors?.[0]?.code,
                `${method} ${path} error code`
            ).to.equal(code);
    });

/**
 * The text of a file the browser downloaded, from the run's downloads folder.
 *
 * @param fileName - the file's name as the download saved it
 */
export const downloadedText = (fileName: string): Cypress.Chainable<string> =>
    cy.readFile<string>(`${Cypress.config('downloadsFolder')}/${fileName}`);

/**
 * The file name a download response gives itself, quoted or not (Express sends it unquoted when it
 * is a plain token). https://github.com/jshttp/content-disposition
 *
 * @param header - the response's `content-disposition` header
 */
export const servedFileName = (header: unknown): string | undefined =>
    typeof header === 'string' ? parse(header).parameters.filename : undefined;

/**
 * A product on preorder with room in its allowance: the editor creates it through the API with a
 * release date ahead, and the admin opens the allowance.
 *
 * @param options - `releaseInDays` how far ahead the release is; `limit` the preorder allowance
 * @param options.title - the English title; unique per call by default
 * @returns a chain yielding the new product's id
 */
export const preorderOnSale = (options: {
    releaseInDays: number;
    limit: number;
    title?: string;
}): Cypress.Chainable<string> =>
    cy
        .apiAs<{ id: string }>('editor', 'POST', '/products', {
            price: '19.90',
            releaseDate: releaseDateIn(options.releaseInDays),
            title:
                options.title ??
                `preorder ${String(Date.now())}-${String(Math.floor(Math.random() * 1000))}`
        })
        .then((product) => {
            const id = String(product?.id);
            cy.apiAs('admin', 'PATCH', `/inventory/levels/${id}`, {
                backorderLimit: options.limit
            });
            return cy.wrap(id, { log: false });
        });

/**
 * Starts a paid order and ships everything that remains, as the admin, through the delivery doors
 * — the setup half of a story that is about what happens after the parcel left.
 *
 * @param orderId - the paid order
 * @param trackingCode - the carrier's handle; required when the order's method is tracked
 * @returns a chain yielding the shipment as the API serialised it
 */
export const shipThroughTheApi = (
    orderId: string,
    trackingCode?: string
): Cypress.Chainable<{ id: string } | null> => {
    cy.apiAs('admin', 'POST', `/orders/${orderId}/process`);
    return cy
        .apiAs<{ items: { id: string }[] }>('admin', 'GET', `/orders/${orderId}/fulfillment-orders`)
        .then((fulfillment) => {
            const group = fulfillment?.items[0];
            if (!group) throw new Error(`shipThroughTheApi: order ${orderId} has no group to ship`);
            return cy.apiAs<{ id: string }>(
                'admin',
                'POST',
                `/delivery/fulfillment-orders/${group.id}/shipments`,
                trackingCode === undefined ? {} : { trackingCode }
            );
        });
};

/**
 * The sentence the "your shipment arrived" mail closes with on the delivery that ends the order,
 * as the English template renders it: the announced last day in long form, a date only, read in
 * UTC, because the deadline is a UTC calendar day and a local rendering could print the day before.
 *
 * @param withdrawUntil - the order's `Order.withdrawUntil`, an ISO timestamp
 */
export const withdrawUntilLine = (withdrawUntil: string): string =>
    `You may withdraw from the purchase until the end of ${new Intl.DateTimeFormat('en', {
        dateStyle: 'long',
        timeZone: 'UTC'
    }).format(new Date(withdrawUntil))}.`;

/**
 * The customer puts one unit of the product in the cart, checks out for pickup, and the admin
 * records the cash: a paid preorder.
 *
 * @param productId - the preorder product
 * @returns a chain yielding the paid order's id
 */
export const paidPreorderBy = (productId: string): Cypress.Chainable<string> => {
    cy.apiAs('user', 'POST', '/cart/items', { productId, quantity: 1 });
    cy.apiAs('user', 'PUT', '/cart/shipping-method', { shippingMethodId: 'pickup' });
    return checkoutAs<{ id: string }>('user').then((order) => {
        const id = String(order?.id);
        cy.apiAs('admin', 'POST', `/orders/${id}/payments`, { method: 'cash' });
        return cy.wrap(id, { log: false });
    });
};

/**
 * The calendar day (UTC) a timestamp falls on, shifted by whole days, spelled the way a date
 * input takes it.
 *
 * @param iso - an ISO timestamp
 * @param days - how many days to shift by; negative goes back
 */
export const dayShifted = (iso: string, days: number): string =>
    new Date(new Date(iso).getTime() + days * 86_400_000).toISOString().slice(0, 10);

/**
 * An order's payment as the API serves it (`GET /orders/{id}/payments`: none or one).
 *
 * @param persona - who reads it
 * @param orderId - the order
 * @returns a chain yielding the payment, or `undefined` when none was started
 */
export const paymentOfOrder = <T>(
    persona: E2ERole,
    orderId: string
): Cypress.Chainable<T | undefined> =>
    cy
        .apiAs<{ items: T[] }>(persona, 'GET', `/orders/${orderId}/payments`)
        .then((list) => cy.wrap<T | undefined>(list?.items[0], { log: false }));

/**
 * An order's credit notes as the API serves them (`GET /orders/{id}/credit-notes`), read until
 * the first one is listed: the note is written after the refund, off the request's path. The last
 * read is yielded either way, so the caller's own assertion reports what it gave up on.
 *
 * @param persona - who reads them
 * @param orderId - the order
 * @returns a chain yielding the list
 */
export const creditNotesOf = (
    persona: E2ERole,
    orderId: string
): Cypress.Chainable<{ items: unknown[] } | null> =>
    eventually(
        () => cy.apiAs<{ items: unknown[] }>(persona, 'GET', `/orders/${orderId}/credit-notes`),
        (notes) => (notes?.items.length ?? 0) > 0
    );

/** How a counter buyer paid: the label the "record payment" method picker shows. */
export type CounterPayment = 'Cash' | 'Bank transfer';

/**
 * A counter sale, start to finish, as the signed-in admin: raises the order in the app ("New
 * order"), records the money on it, hands the goods over (ship with no tracking code, then
 * deliver) and checks it ended delivered. Two returns journeys begin from here, so the walk lives
 * once.
 *
 * @param sale - what was sold, to whom and how it was paid
 * @param sale.title - the title of the product sold (it must exist and have stock)
 * @param sale.quantity - how many units
 * @param sale.paidBy - the method recorded on the order
 * @param sale.accountEmail - the buyer's account email; omitted, the buyer is a walk-in
 * @returns a chain yielding the delivered order's id
 */
export const counterSale = (sale: {
    title: string;
    quantity: number;
    paidBy: CounterPayment;
    accountEmail?: string;
}): Cypress.Chainable<string> => {
    cy.step('staff raise the order: New order, the buyer, one product line');
    cy.visit('/en/sales/orders');
    cy.get('[data-test=orders-new]').click();
    cy.get('#order-create-page').should('exist');
    if (sale.accountEmail) {
        cy.get('[data-test=order-buyer-account] input').check();
        cy.get('[data-test=order-account] input').type(sale.accountEmail);
        cy.get('[role=listbox] [role=option]').contains(sale.accountEmail).click();
    }
    // An account buyer's email is prefilled from the account; only a walk-in's is typed.
    if (!sale.accountEmail) {
        cy.get('[data-test=order-email] input').type('counter-sale@example.com');
    }
    cy.get('[data-test=order-product] input').type(sale.title);
    cy.get('[role=listbox] [role=option]').contains(sale.title).click();
    cy.get('[data-test=order-quantity] input').clear();
    cy.get('[data-test=order-quantity] input').type(String(sale.quantity));
    cy.get('[data-test=order-add-line]').click();
    cy.get('[data-test=order-line]').should('have.length', 1).and('contain.text', sale.title);
    cy.intercept('POST', '**/orders').as('createCounterOrder');
    cy.get('[data-test=order-create-submit]').click();

    return cy.wait('@createCounterOrder').then(({ response }) => {
        expect(response?.statusCode).to.equal(201);
        // `as`: the intercepted body is untyped; a 201 here is the created order.
        const orderId = (response?.body as { id: string }).id;

        cy.step(
            `the ${sale.paidBy.toLowerCase()} is recorded on the order, which moves it to paid`
        );
        cy.visit(`/en/orders/${orderId}/edit`);
        cy.get('[data-test=record-offline-method]').click();
        cy.get('[role=listbox] [role=option]').contains(sale.paidBy).click();
        cy.get('[data-test=record-offline-submit]').click();
        cy.get('[data-test=record-offline-payment-error]').should('not.exist');
        // The order moves to paid a moment after the payment is written: read until it has.
        eventually(
            () => cy.apiAs<{ status: string }>('admin', 'GET', `/orders/${orderId}`),
            (order) => order?.status === 'paid'
        ).should((order) => {
            expect(order?.status).to.equal('paid');
        });

        cy.step('the goods are handed over: ship with no tracking code, then deliver');
        cy.visit(`/en/orders/${orderId}`);
        cy.get('[data-test=open-ship]').first().click();
        cy.get('[data-test=ship-submit]').should('not.be.disabled').click();
        cy.get('[data-test=mark-delivered]').click();
        cy.get('[data-test=mark-delivered]').should('not.exist');
        cy.apiAs<{ status: string }>('admin', 'GET', `/orders/${orderId}`)
            .its('status')
            .should('equal', 'delivered');
        return cy.wrap(orderId, { log: false });
    });
};

/**
 * As the signed-in staff member, opens a return on an order the buyer is not present for: the
 * order page's "open a return" form in staff mode, one line, any reason but a withdrawal. The
 * request starts approved, since staff are the ones answering it.
 *
 * @param request - the return to open
 * @param request.orderId - the delivered order
 * @param request.productId - the product coming back
 * @param request.quantity - how many units of it
 * @param request.reason - the reason's label in the form
 * @returns a chain yielding the new return's id
 */
export const openStaffReturn = (request: {
    orderId: string;
    productId: string;
    quantity: number;
    reason: string;
}): Cypress.Chainable<string> => {
    cy.visit(`/en/orders/${request.orderId}`);
    cy.get('[data-test=return-request-open]').click();
    cy.get(`[data-test=return-line-pick-${request.productId}] input`).check({ force: true });
    cy.get(`[data-test=return-line-quantity-${request.productId}] input`).clear();
    cy.get(`[data-test=return-line-quantity-${request.productId}] input`).type(
        String(request.quantity)
    );
    cy.pickOption('[data-test=return-reason]', request.reason);
    cy.intercept('POST', '**/returns').as('openStaffReturn');
    cy.get('[data-test=return-request-submit]').click();
    return cy.wait('@openStaffReturn').then(({ response }) => {
        expect(response?.statusCode).to.equal(201);
        // `as`: the intercepted body is untyped; a 201 here is the opened return.
        return cy.wrap((response?.body as { id: string }).id, { log: false });
    });
};

/** One audit row, as far as the history journeys read it. */
export interface AuditRowLike {
    action: string;
    outcome: string;
    actorRole: string;
    targetId?: string;
    metadata?: { reason?: string; mode?: string; from?: string; to?: string };
}

/**
 * Every audit row the shop holds for one target, newest first, as the admin API serves them.
 *
 * @param targetId - the order, user or note the rows were written against
 * @returns a chain yielding the rows, up to one page of the contract's largest size
 */
export const auditRowsFor = (targetId: string): Cypress.Chainable<AuditRowLike[]> =>
    cy
        .apiAs<{ items: AuditRowLike[] }>('admin', 'GET', `/audit?target=${targetId}&pageSize=100`)
        .then((list) => list?.items ?? []);

/**
 * Waits until a row for `action` exists: the audit write follows the request, not inside it.
 *
 * @param targetId - the order, user or note
 * @param action - the dotted action name
 * @returns a chain yielding the target's rows once one is `action`
 */
export const auditHas = (targetId: string, action: string): Cypress.Chainable<AuditRowLike[]> =>
    eventually(
        () => auditRowsFor(targetId),
        (rows) => rows.some((row) => row.action === action)
    );
