/**
 * @module
 * Extension points: a module OWNS a slot (a place in one of its views) and any number of other
 * modules CONTRIBUTE components to it through their manifest's `slots` field. The owner reads
 * `useSlot(name)` and renders whatever arrived, so it never imports its contributors — the
 * dependency runs contributor → owner, which is what lets the product page offer "add to cart"
 * without `products` knowing the cart exists.
 *
 * The composition root collects every enabled module's contributions once
 * (`collectModuleSlots`) and provides them under {@link SLOTS_KEY}; the kernel stays ignorant of
 * Pinia and of what a slot's component does. A slot only earns a name here when a second module
 * needs one — see `docs/understand/layers.md`.
 */
import { inject } from 'vue';
import type { Component, InjectionKey } from 'vue';

/**
 * Every slot a module can contribute to, by name. Each slot's owner documents the props its
 * components receive.
 *
 * - `product-actions`: the storefront buttons on the product page; receives `{ product }`.
 * - `product-create-extras`: the product create form, beside its fields; receives
 *   `{ registerAfterCreate }`, a function taking a step to run with the new product's id once it
 *   exists. Stock is not a product field, so `inventory` puts its opening-stock field here.
 * - `availability-watch`: a product view that shows stock (the list, the page) renders
 *   it so the availability of what is on screen is read; receives `{ productIds, staleTime,
 *   withStockCount }` and renders nothing. A slot, not an import, because `inventory` owns the read
 *   and `products` cannot depend on it; the value comes back through the state `products` publishes (`<module>/availability.ts`).
 * - `app-bar`: the shell's app bar, beside the account menu; receives nothing. A contribution
 *   owns its own visibility, because it is mounted for guests too.
 * - `profile-sections`: the profile page's panel grid, between the sessions and the data export;
 *   receives nothing. A contribution is one self-contained panel, so `account` renders the address
 *   book (or any later panel) without knowing which module owns it.
 * - `cart-notices`: the signed-in cart, above its lines; receives `{ refreshSignal }`, a counter the
 *   cart raises after a refused checkout so a notice reads the account again. `orders` puts the
 *   purchase-hold notice here, so `cart` never imports it (`orders` already imports `cart`).
 * - `app-banners`: the shell, inside `<v-main>` above the hero; receives nothing. `account` puts
 *   its verification and staff-enrollment banners here.
 * - `app-dialogs`: the shell, beside `DialogHost`; receives nothing. `account` puts its re-auth
 *   and idle-session dialogs here.
 * - `human-check`: any form view that sends an antibot token; receives nothing and emits
 *   `solved(token: string)`. `antibot` contributes the widget.
 * - `home`: the shell's Home page; receives nothing. `shop` puts the storefront landing here.
 * - `app-footer`: the shell's footer, under the links; receives nothing. `site` puts the operator
 *   line here.
 * - `operator-identity`: `account`'s Terms page, where it says who runs the site; receives
 *   nothing. `site` puts the operator block here.
 * - `privacy-storage`: `site`'s cookies-and-storage table; receives nothing. A contribution is
 *   one `<tbody>` holding the rows of the cookies and storage keys its own module leaves behind.
 */
export type SlotName =
    | 'product-actions'
    | 'product-create-extras'
    | 'availability-watch'
    | 'app-bar'
    | 'profile-sections'
    | 'cart-notices'
    | 'app-banners'
    | 'app-dialogs'
    | 'human-check'
    | 'home'
    | 'app-footer'
    | 'operator-identity'
    | 'privacy-storage';

/**
 * The collected contributions: slot name to the components every enabled module put there, in
 * module order.
 */
export type Slots = Partial<Record<SlotName, Component[]>>;

/**
 * The injection key the composition root provides the collected {@link Slots} under.
 */
export const SLOTS_KEY: InjectionKey<Slots> = Symbol('module-slots');

/**
 * The components contributed to one slot.
 *
 * @param name - The slot the calling view owns.
 * @returns Its contributions, empty when nothing is provided or no module contributes.
 */
export const useSlot = (name: SlotName): Component[] => inject(SLOTS_KEY, {})[name] ?? [];
