/**
 * @module
 * Fills an edit form from its record without ever replacing words the person has not saved. The
 * form is held while a save runs and while it differs from what it started from; a record that
 * moved under those words is a conflict for the page to show, and a save the server took is the
 * new start.
 * @see docs/understand/request-flow-strategies.md#forms-and-late-answers
 */
import { computed, shallowRef, watch, type ComputedRef } from 'vue';
import { isEqual } from 'lodash-es';
import type { IStructureFormValidation } from '@guebbit/vue-toolkit';

/**
 * Everything {@link holdWhileSubmitting} returns.
 */
export interface HeldForm<T> {
    /**
     * Whether the record moved under unsaved words: a field the server changed to a value the form
     * does not show. Saving now would overwrite it, so the page locks Save until the form is reset.
     */
    conflict: ComputedRef<boolean>;
    /**
     * Call once the server took a save: the record becomes the new start. A field untouched since
     * it was sent shows what the server stored (it may have trimmed it); words typed since stay.
     *
     * @param sent - The form's values as they were sent.
     */
    saved: (sent: Partial<T>) => void;
}

/**
 * Hydrates `state`'s form from a record, holding it whenever hydrating would cost typed words.
 *
 * @param state - The form, from `useStructureFormValidation`.
 * @param source - Reads the record into the form's shape; `undefined` until it is loaded.
 * @param recordId - Which record `source` reads: another record always replaces the form.
 * @returns See {@link HeldForm}.
 */
export const holdWhileSubmitting = <TForm extends object, TRecord extends TForm>(
    state: Pick<
        IStructureFormValidation<TForm>,
        'form' | 'isDirty' | 'isSubmitting' | 'setForm' | 'setInitialData' | 'resetForm'
    >,
    source: () => TRecord | undefined,
    recordId: () => string | undefined
): HeldForm<TRecord> => {
    /**
     * What the form started from.
     */
    const start = shallowRef<TRecord>();

    /**
     * The record {@link start} was read from.
     */
    let startId: string | undefined;

    /**
     * Makes a record the form's baseline, without touching what the form shows.
     */
    const startFrom = (record: TRecord) => {
        start.value = record;
        startId = recordId();
        state.setInitialData(record);
    };

    watch(
        // The content, not the object: a patch and its rollback change the record's identity only.
        [state.isSubmitting, state.isDirty, recordId, () => JSON.stringify(source())],
        () => {
            const record = source();
            if (state.isSubmitting.value || !record) return;
            const sameRecord = start.value !== undefined && startId === recordId();
            if (sameRecord && (state.isDirty.value || isEqual(record, start.value))) return;
            startFrom(record);
            state.resetForm();
        },
        { immediate: true }
    );

    return {
        conflict: computed(() => {
            const record = source();
            const from = start.value;
            if (state.isSubmitting.value || !state.isDirty.value || !record || !from) return false;
            // The record's fields as the person left them: any of them may be cleared.
            const shown = state.form.value as Partial<TRecord>;
            // `Object.keys` answers `string[]`; these are the record's own keys.
            return (Object.keys(record) as (keyof TRecord)[]).some(
                (key) => !isEqual(record[key], from[key]) && !isEqual(record[key], shown[key])
            );
        }),
        saved: (sent) => {
            const record = source();
            if (!record) return;
            const shown = state.form.value as Partial<TRecord>;
            // `Object.fromEntries` forgets the keys; each entry is a record field, so a form field.
            state.setForm(
                Object.fromEntries(
                    Object.entries(record).filter(([key]) =>
                        isEqual(shown[key as keyof TRecord], sent[key as keyof TRecord])
                    )
                ) as Partial<TForm>
            );
            startFrom(record);
        }
    };
};
