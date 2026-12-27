/**
 * @module
 * A stand-in for the `human-check` slot's widget, for specs of the forms that host it: it emits
 * `solved` with a fixed token the moment it mounts, as the real widget does once a visitor passes.
 * The widget's own branching is `src/modules/<name>/tests/human-check.spec.ts`'s job.
 */
import { defineComponent } from 'vue';
import { SLOTS_KEY } from '@/kernel/slots';

/**
 * A `human-check` contribution that is already solved.
 *
 * @param token - What it emits as `solved`.
 */
export const solvedHumanCheck = (token: string) =>
    defineComponent({
        name: 'HumanCheckStub',
        props: { resetSignal: { type: Number, default: 0 } },
        emits: ['solved'],
        template: '<span />',
        mounted() {
            this.$emit('solved', token);
        }
    });

/**
 * The mount option that provides the `human-check` slot with the given contributions.
 *
 * @param humanChecks - What modules contribute; none is a build without `antibot`.
 */
export const provideHumanChecks = (humanChecks: ReturnType<typeof solvedHumanCheck>[]) => ({
    // `SLOTS_KEY` is a Symbol-typed InjectionKey; `provide` takes the symbol itself.
    [SLOTS_KEY as symbol]: { 'human-check': humanChecks }
});
