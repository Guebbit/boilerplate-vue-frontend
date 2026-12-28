/**
 * @module
 * Fills an edit form from its record without ever replacing words the person has not saved. The
 * form is held while a save runs and while it differs from what it started from; a record that
 * moved under those words is a conflict for the page to show, and a save the server took is the
 * new start. A save that got no answer may have been taken, so what it sent is not a colleague's.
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
     * neither shows nor sent. Saving now would overwrite it, so the page locks Save until the form
     * is reset.
     */
    conflict: ComputedRef<boolean>;
    /**
     * Call once the server took a save: the record becomes the new start. A field untouched since
     * it was sent shows what the server stored (it may have trimmed it); words typed since stay.
     *
     * @param sent - The form's values as they were sent.
     */
    saved: (sent: Partial<T>) => void;
    /**
     * Call when the server refused the last press: nothing of it was stored, so the same value seen
     * later is somebody else's.
     */
    refused: () => void;
}

/**
 * A value as the server would store it: text trimmed, and an emptied field comes back absent.
 */
const asStored = (value: unknown) => (typeof value === 'string' ? value.trim() : (value ?? ''));

/**
 * Whether the server would store both values as one.
 */
const same = (one: unknown, other: unknown) => isEqual(asStored(one), asStored(other));

/**
 * Hydrates `state`'s form from a record, holding it whenever hydrating would cost typed words.
 *
 * @param state - The form, from `useStructureFormValidation`.
 * @param source - Reads the record into the form's shape; `undefined` until it is loaded.
 * @param recordId - Which record `source` reads: another record always replaces the form.
 * @param onLanded - Called when the record holds all the form shows, though no answer said so: a
 *  save that was thought lost was taken.
 * @returns See {@link HeldForm}.
 */
export const holdWhileSubmitting = <TForm extends object, TRecord extends TForm>(
    state: Pick<
        IStructureFormValidation<TForm>,
        'form' | 'isDirty' | 'isSubmitting' | 'setForm' | 'setInitialData' | 'resetForm'
    >,
    source: () => TRecord | undefined,
    recordId: () => string | undefined,
    onLanded?: () => void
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
     * What each press sent since the start: any of them may have been stored without an answer, and
     * on a bad line it may be the first.
     */
    const attempts = shallowRef<Partial<TRecord>[]>([]);

    watch(
        state.isSubmitting,
        (submitting) => {
            // A shallow copy: the form may hold a `File`.
            if (submitting) attempts.value = [...attempts.value, { ...state.form.value }];
        },
        { flush: 'sync' }
    );

    /**
     * Whether a field of the record holds what the form started from, or what a press sent. A press
     * counts only while the person still has the field changed: once they put it back, the same
     * value from outside is a colleague's.
     */
    const isKnown = (record: TRecord, key: keyof TRecord, from: TRecord, shown: Partial<TRecord>) =>
        same(record[key], from[key]) ||
        (!same(shown[key], from[key]) &&
            attempts.value.some((sent) => same(record[key], sent[key])));

    /**
     * Puts the record's value in each form field `taken` picks.
     */
    const takeFromRecord = (record: TRecord, taken: (key: keyof TRecord) => boolean) => {
        // `Object.fromEntries` forgets the keys; each entry is a record field, so a form field.
        state.setForm(
            Object.fromEntries(
                Object.entries(record).filter(([key]) => taken(key as keyof TRecord))
            ) as Partial<TForm>
        );
    };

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
            const from = start.value;
            const sameRecord = from !== undefined && startId === recordId();
            if (sameRecord && isEqual(record, from)) return;
            const dirty = state.isDirty.value;
            if (!sameRecord || !dirty) {
                startFrom(record);
                attempts.value = [];
                state.resetForm();
                return;
            }

            // Words are unsaved: the record is the new start only if this form knows every field.
            // What the form shows does not count: another door may show a value and roll it back.
            const shown = state.form.value as Partial<TRecord>;
            // `Object.keys` answers `string[]`; these are the record's own keys.
            const keys = Object.keys(record) as (keyof TRecord)[];
            if (keys.some((key) => !isKnown(record, key, from, shown))) return;
            // A field still as it was sent shows what was stored; words typed since stay.
            takeFromRecord(
                record,
                (key) =>
                    same(record[key], shown[key]) &&
                    attempts.value.some((sent) => isEqual(shown[key], sent[key]))
            );
            startFrom(record);
            attempts.value = [];
            if (!state.isDirty.value) onLanded?.();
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
                (key) => !isKnown(record, key, from, shown) && !same(record[key], shown[key])
            );
        }),
        saved: (sent) => {
            const record = source();
            if (!record) return;
            const shown = state.form.value as Partial<TRecord>;
            takeFromRecord(record, (key) => isEqual(shown[key], sent[key]));
            startFrom(record);
            // The last press only: it may hold a second request whose answer is still to come.
            attempts.value = attempts.value.slice(-1);
        },
        refused: () => {
            attempts.value = attempts.value.slice(0, -1);
        }
    };
};
