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
 * Pinia and of what a slot's component does. It names only the shell's slots and `profile-sections`;
 * every other slot is named by the module that owns it, in that module's `module.ts`, by
 * declaration merging into {@link SlotNames} — see `docs/understand/layers.md`. A module that
 * fills a slot whose owner is not installed fails `type-check-only`, on purpose: the fill has
 * nowhere to render.
 */
import { inject } from 'vue';
import type { Component, InjectionKey } from 'vue';

/**
 * Every slot a module can contribute to, by name: the shell's and the framework's here, the rest
 * declared by the module that owns them, in its `module.ts`, by merging into this interface. Each
 * slot's owner documents the props its components receive.
 */
export interface SlotNames {
    /**
     * The shell's app bar, beside the account menu; receives nothing. A contribution owns its own
     * visibility, because it is mounted for guests too.
     */
    'app-bar': true;
    /**
     * The profile page's panel grid, between the sessions and the data export; receives nothing. A
     * contribution is one self-contained panel, so `account` renders the address book (or any
     * later panel) without knowing which module owns it.
     */
    'profile-sections': true;
    /**
     * The shell, inside `<v-main>` above the hero; receives nothing. `account` puts its
     * verification and staff-enrollment banners here.
     */
    'app-banners': true;
    /**
     * The shell, beside `DialogHost`; receives nothing. `account` puts its re-auth and
     * idle-session dialogs here.
     */
    'app-dialogs': true;
    /**
     * Any form view that sends an antibot token; receives an optional `resetSignal` number, raised
     * once a try has spent the check (`useAntibotToken`), and emits `solved(token: string)`.
     * `antibot` contributes the widget.
     */
    'human-check': true;
    /**
     * The shell's Home page; receives nothing. `shop` puts the storefront landing here.
     */
    home: true;
    /**
     * The shell's footer, under the links; receives nothing. `site` puts the operator line here.
     */
    'app-footer': true;
}

/**
 * The name of any slot: the kernel's own and every one a module merged into {@link SlotNames}.
 */
export type SlotName = keyof SlotNames;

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
