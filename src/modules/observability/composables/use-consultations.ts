/**
 * @module
 * The profile card's read: one page of when staff opened the signed-in person's data, newest first
 * (`GET /account/consultations`). The shape of `use-audit-trail.ts`: a failure lands in `error`
 * instead of rejecting, so a dead endpoint shows a line on the card and not a blank profile.
 */
import { computed, type ComputedRef, type Ref } from 'vue';
import { useAsyncAction } from '@guebbit/vue-toolkit';
import { listAccountConsultations } from '@api';
import type { AuditConsultation } from '@types';
import { translate } from '@/i18n';
import { getErrorMessage } from '@/infrastructure/utils/errors.ts';

/**
 * Rows per page: the card sits among the profile's panels, so a short page.
 */
const PAGE_SIZE = 5;

/**
 * What {@link useConsultations} returns.
 */
export interface UseConsultationsReturn {
    /** The rows of the current page, newest first. */
    items: ComputedRef<AuditConsultation[]>;
    /** How many days back the list reaches; `undefined` until the first read lands. */
    windowDays: ComputedRef<number | undefined>;
    /** How many pages the list spans. */
    pages: ComputedRef<number>;
    /** Whether a read is in flight. */
    loading: Ref<boolean>;
    /** The last read's failure message, if it failed. */
    error: Ref<string | undefined>;
    /** Reads one page, the first by default. */
    fetchPage: (page?: number) => Promise<void>;
}

/**
 * Reads the signed-in person's consultations, a page at a time.
 *
 * @returns The rows, the window, the page count, the load and error state, and the reader.
 */
export const useConsultations = (): UseConsultationsReturn => {
    const { data, error, loading, run } = useAsyncAction(
        (page: number) => listAccountConsultations({ page, pageSize: PAGE_SIZE }),
        {
            fallbackErrorMessage: translate('profile-consultations.error-load'),
            resolveError: getErrorMessage
        }
    );

    return {
        items: computed(() => data.value?.items ?? []),
        windowDays: computed(() => data.value?.windowDays),
        pages: computed(() => data.value?.meta.totalPages ?? 0),
        loading,
        error,
        fetchPage: (page = 1) => run(page).then(() => undefined)
    };
};
