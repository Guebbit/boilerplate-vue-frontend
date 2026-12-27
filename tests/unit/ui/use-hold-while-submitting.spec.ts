/**
 * @module
 * `holdWhileSubmitting` — an edit form is filled from its record, and never over words not saved
 * yet: held while a save runs and while the form is changed, a conflict when the record moved under
 * those words, and a save the server took as the new start. Run over the real form composable.
 */
import { describe, expect, it } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import { useStructureFormValidation } from '@guebbit/vue-toolkit';
import { holdWhileSubmitting } from '@/ui/composables/use-hold-while-submitting.ts';

/** The record's form shape, plus what only the form holds. */
interface Fields {
    title?: string;
    body?: string;
    file?: string;
}

/** A record on screen, its form, and the hold between them. */
const setUp = () => {
    const record = ref<{ id: string; title: string; body: string } | undefined>({
        id: '1',
        title: 'a',
        body: 'b'
    });
    const scope = effectScope();
    const made = scope.run(() => {
        const state = useStructureFormValidation<Fields>({});
        const held = holdWhileSubmitting(
            state,
            () => record.value && { title: record.value.title, body: record.value.body },
            () => record.value?.id
        );
        return { state, held };
    })!;
    /** Someone else saves the record. */
    const move = (changes: Partial<{ id: string; title: string; body: string }>) => {
        record.value = { ...record.value!, ...changes };
    };
    return { record, move, ...made };
};

describe('holdWhileSubmitting', () => {
    it('fills the form, and follows the record while nothing is typed', async () => {
        const { state, held, move } = setUp();
        expect(state.form.value).toEqual({ title: 'a', body: 'b' });

        move({ title: 'theirs' });
        await nextTick();

        expect(state.form.value.title).toBe('theirs');
        expect(held.conflict.value).toBe(false);
    });

    it('keeps typed words when the record moves, and calls it a conflict', async () => {
        const { state, held, move } = setUp();
        state.form.value.title = 'mine';

        move({ title: 'theirs' });
        await nextTick();

        expect(state.form.value.title).toBe('mine');
        expect(held.conflict.value).toBe(true);
    });

    it('calls it a conflict when a field not typed in moves: a save would undo it', async () => {
        const { state, held, move } = setUp();
        state.form.value.file = 'picked.png';

        move({ body: 'theirs' });
        await nextTick();

        expect(state.form.value.file).toBe('picked.png');
        expect(held.conflict.value).toBe(true);
    });

    it('is no conflict when the record moved to what the form shows', async () => {
        const { state, held, move } = setUp();
        state.form.value.title = 'mine';

        move({ title: 'mine' });
        await nextTick();

        expect(held.conflict.value).toBe(false);
    });

    it('follows the latest record again once the form is put back', async () => {
        const { state, held, move } = setUp();
        state.form.value.title = 'mine';
        move({ title: 'theirs' });
        await nextTick();

        state.resetForm();
        await nextTick();

        expect(state.form.value.title).toBe('theirs');
        expect(held.conflict.value).toBe(false);
    });

    it('leaves the form alone while a save runs', async () => {
        const { state, move } = setUp();
        state.isSubmitting.value = true;

        move({ title: 'optimistic' });
        await nextTick();

        expect(state.form.value.title).toBe('a');
    });

    it('takes a good save as the start: the tidied value shows, later words stay', async () => {
        const { state, held, move } = setUp();
        state.form.value = { title: 'mine ', body: 'typed after the press' };
        state.isSubmitting.value = true;
        move({ title: 'mine' });

        held.saved({ title: 'mine ', body: 'b' });
        state.isSubmitting.value = false;
        await nextTick();

        expect(state.form.value).toEqual({ title: 'mine', body: 'typed after the press' });
        expect(state.isDirty.value).toBe(true);
        expect(held.conflict.value).toBe(false);
    });

    it('takes another record whatever the form holds', async () => {
        const { state, move } = setUp();
        state.form.value.title = 'mine';

        move({ id: '2', title: 'other' });
        await nextTick();

        expect(state.form.value.title).toBe('other');
        expect(state.isDirty.value).toBe(false);
    });
});
