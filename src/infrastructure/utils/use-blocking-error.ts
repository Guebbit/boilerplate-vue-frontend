/**
 * @module
 * The inline half of error handling for a workflow that cannot proceed — a save, delete, refund
 * or lookup that failed, or a lookup that came back empty. Pairs with `InlineErrorAlert`
 * (`src/ui/molecules/`) the same way `notifyErrorMessages` (this directory's `errors.ts`) pairs
 * with a toast: every real failure still reaches Faro, but the message stays local to the form or
 * panel it blocked instead of joining the toast queue. Lives here rather than in `ui/composables`
 * because it reaches into observability, and `ui` may not — see `eslint.config.ts`'s tier
 * boundary rules. See docs/understand/request-flow.md for which pairing a call site should use.
 *
 * A failure that lands after its page is gone has nowhere to show: it becomes a toast, for the
 * same person only.
 * @see docs/understand/request-flow-strategies.md#forms-and-late-answers
 */
import { onScopeDispose, ref, toValue, type MaybeRefOrGetter, type Ref } from 'vue';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { getErrorMessage, isDroppedStep, isGatewayFailure } from '@/infrastructure/utils/errors.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';

/**
 * Whether what a write did is unknown: no answer at all, or a proxy's own 502 or 504. No fixed
 * sentence about the outcome ("still a draft") can be true then.
 *
 * @param error - Unknown rejected value, normally the problem from `onResponseReject`.
 */
const outcomeUnknown = (error: unknown): boolean =>
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error.status === 0 ||
        ((error.status === 502 || error.status === 504) && isGatewayFailure(error)));

/**
 * Everything {@link useBlockingError} returns.
 */
export interface UseBlockingErrorReturn {
    /**
     * The current message, or `undefined` before a failure or after {@link clear}. Callers set
     * it back to `undefined` on their own next success — this composable only ever writes it
     * through {@link report} or {@link warn}.
     */
    message: Ref<string | undefined>;
    /**
     * The current message's tone — `'error'` from {@link report}, `'warning'` from {@link warn}.
     * Read by `InlineErrorAlert` to colour the alert; meaningless while {@link message} is unset.
     */
    type: Ref<'error' | 'warning'>;
    /**
     * Records a caught error as this workflow's own blocking message, and reports it to Faro —
     * the same observability half `notifyErrorMessages` performs for a toasted one. A dropped
     * step (`isDroppedStep`) records nothing.
     *
     * @param error - The original thrown value, forwarded untouched to Faro.
     * @param text - Already-translated copy to show in place of the error's own message.
     */
    report: (error: unknown, text?: string) => void;
    /**
     * Records an expected absence — a lookup that matched nothing, not a failure — as this
     * workflow's own blocking message. Unlike {@link report}, nothing reaches Faro: there is
     * nothing here an error monitor should ever see.
     *
     * @param text - Already-translated copy to show.
     */
    warn: (text: string) => void;
    /**
     * Clears a stale message, typically right before the workflow's next attempt.
     */
    clear: () => void;
}

/**
 * One blocked workflow's own error state — a save, delete, refund or lookup a view renders
 * through `InlineErrorAlert` instead of a toast, because the failure needs to stay next to
 * whatever it stopped rather than fade with the toast queue.
 *
 * @param failedText - What failed, in words ("The note could not be published."): the toast a
 *  failure becomes once the page is gone. Absent, the toast repeats the message.
 * @returns See {@link UseBlockingErrorReturn}.
 */
export const useBlockingError = (failedText?: MaybeRefOrGetter<string>): UseBlockingErrorReturn => {
    /**
     * The message this workflow is currently blocked on.
     */
    const message = ref<string>();

    /**
     * The current message's tone.
     */
    const type = ref<'error' | 'warning'>('error');

    /**
     * Whether the page holding this state is gone.
     */
    const pageGone = usePageGone();

    /**
     * Who was looking when it went. A toast about their write is not for whoever comes next.
     */
    let leftBy: string | undefined;

    onScopeDispose(() => {
        leftBy = useSessionStore().viewer?.id;
    }, true);

    /**
     * Toasts a failure nobody can see in place.
     */
    const tellIfGone = (text: string) => {
        // Signed out before leaving: there is nobody to tell.
        if (pageGone() && leftBy !== undefined && useSessionStore().viewer?.id === leftBy)
            useNotificationsStore().addMessage(text);
    };

    return {
        message,
        type,
        report: (error: unknown, text?: string) => {
            if (isDroppedStep(error)) return;
            const unknown = outcomeUnknown(error);
            const fixed = unknown ? undefined : text;
            type.value = 'error';
            message.value = fixed ?? getErrorMessage(error);
            useObservabilityStore().captureException(error);
            tellIfGone(unknown ? message.value : (fixed ?? toValue(failedText) ?? message.value));
        },
        warn: (text: string) => {
            type.value = 'warning';
            message.value = text;
            tellIfGone(toValue(failedText) ?? text);
        },
        clear: () => {
            message.value = undefined;
        }
    };
};
