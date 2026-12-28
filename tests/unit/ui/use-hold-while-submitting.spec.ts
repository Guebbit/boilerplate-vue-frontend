/**
 * @module
 * `holdWhileSubmitting` — an edit form is filled from its record, and never over words not saved
 * yet: held while a save runs and while the form is changed, a conflict when the record moved under
 * those words, and a save the server took as the new start. Run over the real form composable.
 */
import { describe, expect, it, vi } from 'vitest';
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
const setUp = (onLanded?: () => void) => {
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
            () => record.value?.id,
            onLanded
        );
        return { state, held };
    })!;
    /** Someone else saves the record. */
    const move = (changes: Partial<{ id: string; title: string; body: string }>) => {
        record.value = { ...record.value!, ...changes };
    };
    /** A press whose answer never comes: the form is sent, and nothing says what became of it. */
    const press = () => {
        made.state.isSubmitting.value = true;
        made.state.isSubmitting.value = false;
    };
    return { record, move, press, ...made };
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

describe('holdWhileSubmitting, a save that got no answer', () => {
    it('takes what this form sent as its own: typing on is no conflict', async () => {
        const { state, held, move, press } = setUp();
        state.form.value.title = 'sent ';
        press();
        state.form.value.title = 'sent and more';

        move({ title: 'sent' });
        await nextTick();

        expect(held.conflict.value).toBe(false);
        expect(state.form.value.title).toBe('sent and more');
        expect(state.isDirty.value).toBe(true);
        state.resetForm();
        expect(state.form.value.title).toBe('sent');
    });

    it('knows every press: on a bad line the first may be the one that landed', async () => {
        const { state, held, move, press } = setUp();
        state.form.value.title = 'one';
        press();
        state.form.value.title = 'two';
        press();

        move({ title: 'one' });
        await nextTick();

        expect(held.conflict.value).toBe(false);
    });

    it('keeps the last press after a good half: the other half may be the lost one', async () => {
        const { state, held, move } = setUp();
        state.form.value = { title: 'mine', body: 'mine too' };
        state.isSubmitting.value = true;
        move({ title: 'mine' });
        held.saved({ title: 'mine', body: 'b' });
        state.isSubmitting.value = false;
        await nextTick();
        state.form.value.body = 'mine too, and more';

        move({ body: 'mine too' });
        await nextTick();

        expect(held.conflict.value).toBe(false);
    });

    it('takes a record that holds all the form shows as landed, tidied text included', async () => {
        const onLanded = vi.fn();
        const { state, move, press } = setUp(onLanded);
        state.form.value.title = 'sent ';
        press();

        move({ title: 'sent' });
        await nextTick();

        expect(state.form.value.title).toBe('sent');
        expect(state.isDirty.value).toBe(false);
        expect(onLanded).toHaveBeenCalledTimes(1);
    });

    it('does not eat a space typed after the press', async () => {
        const onLanded = vi.fn();
        const { state, held, move, press } = setUp(onLanded);
        state.form.value.title = 'hello';
        press();
        state.form.value.title = 'hello ';

        move({ title: 'hello' });
        await nextTick();

        expect(state.form.value.title).toBe('hello ');
        expect(held.conflict.value).toBe(false);
        expect(onLanded).not.toHaveBeenCalled();
    });

    it('still calls a colleague’s change of another field a conflict', async () => {
        const { state, held, move, press } = setUp();
        state.form.value.title = 'mine';
        press();

        move({ title: 'mine', body: 'theirs' });
        await nextTick();

        expect(held.conflict.value).toBe(true);
    });

    it('does not count a value the person has put back: a colleague may have set it', async () => {
        const { state, held, move, press } = setUp();
        state.form.value.body = 'x';
        press();
        state.form.value = { title: 'mine', body: 'b' };

        move({ body: 'x' });
        await nextTick();

        expect(held.conflict.value).toBe(true);
    });

    it('does not count what "Reset" dropped', async () => {
        const { state, held, move, press } = setUp();
        state.form.value.title = 'B';
        press();
        state.resetForm();
        await nextTick();
        state.form.value.body = 'typed';

        move({ title: 'B' });
        await nextTick();

        expect(held.conflict.value).toBe(true);
    });

    it('does not count a press the server refused', async () => {
        const { state, held, move, press } = setUp();
        state.form.value.title = 'B';
        press();
        held.refused();
        state.form.value.title = 'C';

        move({ title: 'B' });
        await nextTick();

        expect(held.conflict.value).toBe(true);
    });

    it('is no conflict when another door’s value was shown, then rolled back', async () => {
        const { state, held, move } = setUp();
        state.form.value.title = 'mine';

        move({ title: 'mine' });
        await nextTick();
        move({ title: 'a' });
        await nextTick();

        expect(held.conflict.value).toBe(false);
    });
});
