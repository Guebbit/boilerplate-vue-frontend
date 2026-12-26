/**
 * @module
 * Personal tokens — public barrel: everything this module offers a sibling to import.
 *
 * Unused exports are allowed on purpose: an export nobody imports yet costs nothing, and a missing
 * one makes the next author copy the logic.
 *
 * Never published: views, routes, the manifest, `response-schemas.ts` and locales, plus
 * `schemas.ts` unless a sibling imports it (it pulls the generated Zod contract into the entry
 * chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets).
 * The rule: `docs/understand/strategic-ddd.md` §5.
 */

export * from './enums';
export * from './stores/own';
export * from './stores/all';
export * from './domain/permission-groups';
export * from './composables/use-permission-words';
export { default as PersonalTokensTable } from './components/PersonalTokensTable.vue';
