/**
 * @module
 * Addresses — public barrel: everything this module offers a sibling to import.
 *
 * Unused exports are allowed on purpose: an export nobody imports yet costs nothing, and a missing
 * one makes the next author copy the logic.
 *
 * Never published: routes, the manifest, `response-schemas.ts` and locales, plus
 * `schemas.ts` unless a sibling imports it (it pulls the generated Zod contract into the entry
 * chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets).
 * The rule: `docs/understand/strategic-ddd.md` §5.
 */

export * from './stores/addresses';
export { default as AddressFormDialog } from './components/AddressFormDialog.vue';
export { default as AddressPicker } from './components/AddressPicker.vue';
export { default as ProfileAddresses } from './components/ProfileAddresses.vue';
