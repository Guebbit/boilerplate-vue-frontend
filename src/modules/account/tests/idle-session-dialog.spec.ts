/**
 * `IdleSessionDialog` — the "still there?" prompt of the staff idle timeout. It counts down from
 * the server's own numbers (`idle` and `lifetimeEndsAt` on the credential store), opens two minutes
 * before whichever limit ends the session first, asks the server on "stay", leaves on "sign out",
 * and ends the session here when the clock runs out. The staff lifetime cap warns too, but
 * activity cannot extend it, so it has no "stay".
 * The credential store is mocked: its own calls are `credential.spec.ts`'s job, this file's is the dialog.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { ref } from 'vue';
import { useCoreStore, useNotificationsStore } from '@guebbit/vue-toolkit';
import IdleSessionDialog from '../components/IdleSessionDialog.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

// The dialog's words live in this module's dictionary, which the app wires in at boot.
wireModulesIntoCore();

/** The idle clock the mocked store reports; `undefined` is a customer. */
const idle = ref<{ timeoutMs: number; endsAt: number } | undefined>();

/** The lifetime cap's deadline the mocked store reports; `undefined` is no cap. */
const lifetimeEndsAt = ref<number | undefined>();

/** The counter the store bumps when a session ended for inactivity. */
const idleSignal = ref(0);

/** Stub for the router's `replace`, which re-runs the route guard once the session ended. */
const replace = vi.fn();

/** Stubs for the store actions the dialog drives. */
const touchSession = vi.fn();

const signalIdle = vi.fn();

const signalExpired = vi.fn();

const logout = vi.fn();

/** What takes the page away. */
const hidePageUntilNext = vi.fn<() => void>();

/** The one function every failed sign-out goes to; its own file tests it. */
const offerToFinishSignOut = vi.fn<() => Promise<void>>();

vi.mock('../unfinished-sign-out.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../unfinished-sign-out.ts')>()),
    hidePageUntilNext: () => hidePageUntilNext(),
    offerToFinishSignOut: () => offerToFinishSignOut()
}));

vi.mock('vue-router', () => ({
    useRoute: () => ({ path: '/plain', query: { tab: '1' }, hash: '' }),
    useRouter: () => ({ replace })
}));

vi.mock('../stores/credential.ts', () => ({
    useCredentialStore: () => ({
        idle,
        lifetimeEndsAt,
        idleSignal,
        touchSession,
        signalIdle,
        signalExpired,
        logout
    })
}));

/** Thirty minutes, the staff default. */
const LIMIT_MS = 30 * 60_000;

/** Mounts the dialog with the plugins it needs, its `VDialog` replaced by a plain slot. */
const mountDialog = () =>
    mount(IdleSessionDialog, {
        global: {
            plugins: [vuetify, i18n],
            stubs: {
                VDialog: {
                    props: ['modelValue'],
                    template: '<div v-if="modelValue"><slot /></div>'
                }
            }
        }
    });

/** Sets the clock so the session has `seconds` left. */
const withSecondsLeft = (seconds: number) => {
    idle.value = { timeoutMs: LIMIT_MS, endsAt: Date.now() + seconds * 1000 };
};

/** Sets the lifetime cap so the session has `seconds` left before it. */
const withCapIn = (seconds: number) => {
    lifetimeEndsAt.value = Date.now() + seconds * 1000;
};

beforeEach(() => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    idleSignal.value = 0;
    replace.mockReset();
    idle.value = undefined;
    lifetimeEndsAt.value = undefined;
    touchSession.mockReset().mockResolvedValue(true);
    signalIdle.mockReset();
    signalExpired.mockReset();
    logout.mockReset().mockResolvedValue(undefined);
    offerToFinishSignOut.mockReset().mockResolvedValue(undefined);
    hidePageUntilNext.mockReset();
    return loadLocale('en');
});

afterEach(() => {
    vi.useRealTimers();
});

describe('IdleSessionDialog', () => {
    it('says why and re-enters the current route through the guard when a session ended for inactivity', async () => {
        mountDialog();

        idleSignal.value += 1;
        await flushPromises();

        expect(useNotificationsStore().messages.map((entry) => entry.message)).toContain(
            'Your session ended after a period of inactivity. Please sign in again.'
        );
        expect(replace).toHaveBeenCalledWith(
            expect.objectContaining({ path: '/plain', query: { tab: '1' }, force: true })
        );
    });

    it('renders nothing for a customer, whose session never idles out', () => {
        const wrapper = mountDialog();

        vi.advanceTimersByTime(5000);

        expect(wrapper.find('[data-test="idle-session-dialog"]').exists()).toBe(false);
    });

    it('stays closed while there is more than two minutes left', async () => {
        withSecondsLeft(600);
        const wrapper = mountDialog();

        await vi.advanceTimersByTimeAsync(2000);

        expect(wrapper.find('[data-test="idle-session-dialog"]').exists()).toBe(false);
    });

    it('opens inside the warning window, counting down', async () => {
        withSecondsLeft(100);
        const wrapper = mountDialog();

        await vi.advanceTimersByTimeAsync(1000);

        expect(wrapper.find('[data-test="idle-session-dialog"]').text()).toContain('1:39');
    });

    it('asks the server on "stay signed in"', async () => {
        withSecondsLeft(60);
        const wrapper = mountDialog();
        await vi.advanceTimersByTimeAsync(1000);

        await wrapper.find('[data-test="idle-session-stay"]').trigger('click');

        expect(touchSession).toHaveBeenCalledTimes(1);
    });

    it('opens again and says it did not work when "stay signed in" fails', async () => {
        // What the store does: the send moves the clock on, the failure puts the old end back.
        touchSession.mockImplementationOnce(() => {
            const before = idle.value;
            withSecondsLeft(1740);
            return Promise.resolve().then(() => {
                idle.value = before;
                return false;
            });
        });
        withSecondsLeft(60);
        const wrapper = mountDialog();
        await vi.advanceTimersByTimeAsync(1000);
        const said = () => wrapper.find('[data-test="idle-session-stay-failed"]');
        expect(said().exists()).toBe(false);

        await wrapper.find('[data-test="idle-session-stay"]').trigger('click');
        await flushPromises();

        expect(said().text()).toContain(
            'We could not extend your session. Check your connection and try again.'
        );

        // Extended after all: the line is gone the next time the prompt opens.
        withSecondsLeft(1740);
        await vi.advanceTimersByTimeAsync(1000);
        withSecondsLeft(60);
        await vi.advanceTimersByTimeAsync(1000);

        expect(said().exists()).toBe(false);
    });

    it('signs out on "sign out"', async () => {
        withSecondsLeft(60);
        const wrapper = mountDialog();
        await vi.advanceTimersByTimeAsync(1000);

        await wrapper.find('[data-test="idle-session-leave"]').trigger('click');

        expect(logout).toHaveBeenCalledTimes(1);
        expect(offerToFinishSignOut).not.toHaveBeenCalled();
    });

    it('takes the page away and blocks the screen before the server answers', async () => {
        const answer = Promise.withResolvers<undefined>();
        logout.mockReturnValue(answer.promise);
        withSecondsLeft(60);
        const wrapper = mountDialog();
        await vi.advanceTimersByTimeAsync(1000);

        await wrapper.find('[data-test="idle-session-leave"]').trigger('click');

        expect(hidePageUntilNext).toHaveBeenCalledBefore(logout);
        expect(useCoreStore().isLoading(['core'])).toBe(true);

        answer.resolve(undefined);
        await flushPromises();
        expect(useCoreStore().isLoading(['core'])).toBe(false);
    });

    it('offers to finish a sign-out the server did not confirm', async () => {
        logout.mockRejectedValue(new Error('offline'));
        withSecondsLeft(60);
        const wrapper = mountDialog();
        await vi.advanceTimersByTimeAsync(1000);

        await wrapper.find('[data-test="idle-session-leave"]').trigger('click');
        await flushPromises();

        expect(offerToFinishSignOut).toHaveBeenCalledTimes(1);
    });

    it('ends the session here when the clock runs out', async () => {
        withSecondsLeft(3);
        mountDialog();

        await vi.advanceTimersByTimeAsync(4000);

        expect(signalIdle).toHaveBeenCalled();
    });

    describe('the staff lifetime cap', () => {
        it('warns before the cap when it ends the session first, with no "stay" button', async () => {
            withSecondsLeft(1500);
            withCapIn(100);
            const wrapper = mountDialog();

            await vi.advanceTimersByTimeAsync(1000);

            const dialog = wrapper.find('[data-test="idle-session-dialog"]');
            expect(dialog.text()).toContain('1:39');
            expect(dialog.text()).toContain('Save your work');
            expect(wrapper.find('[data-test="idle-session-stay"]').exists()).toBe(false);
        });

        it('warns about the cap for a staff member whose idle timeout is off', async () => {
            withCapIn(100);
            const wrapper = mountDialog();

            await vi.advanceTimersByTimeAsync(1000);

            expect(wrapper.find('[data-test="idle-session-dialog"]').exists()).toBe(true);
        });

        it('still asks "stay signed in" when idle ends the session first', async () => {
            withSecondsLeft(100);
            withCapIn(5000);
            const wrapper = mountDialog();

            await vi.advanceTimersByTimeAsync(1000);

            expect(wrapper.find('[data-test="idle-session-stay"]').exists()).toBe(true);
            expect(wrapper.find('[data-test="idle-session-dismiss"]').exists()).toBe(false);
        });

        it('closes on "I\'ll save my work" so the work can be saved, and stays closed', async () => {
            withCapIn(100);
            const wrapper = mountDialog();
            await vi.advanceTimersByTimeAsync(1000);

            await wrapper.find('[data-test="idle-session-dismiss"]').trigger('click');
            await vi.advanceTimersByTimeAsync(5000);

            expect(wrapper.find('[data-test="idle-session-dialog"]').exists()).toBe(false);
        });

        it('stays closed when a later answer re-reads the deadline', async () => {
            withCapIn(100);
            const wrapper = mountDialog();
            await vi.advanceTimersByTimeAsync(1000);
            await wrapper.find('[data-test="idle-session-dismiss"]').trigger('click');

            // Every answer shifts the deadline by the time it took to arrive: seconds.
            lifetimeEndsAt.value = Date.now() + 99_000;
            await vi.advanceTimersByTimeAsync(1000);

            expect(wrapper.find('[data-test="idle-session-dialog"]').exists()).toBe(false);
        });

        it('warns again for a NEW session, whose deadline is hours away from the dismissed one', async () => {
            withCapIn(100);
            const wrapper = mountDialog();
            await vi.advanceTimersByTimeAsync(1000);
            await wrapper.find('[data-test="idle-session-dismiss"]').trigger('click');

            // A sign-in in another tab: a day-long cap, then the clock reaches its last 100 s.
            lifetimeEndsAt.value = Date.now() + 86_400_000;
            await vi.advanceTimersByTimeAsync(86_400_000 - 100_000);

            expect(wrapper.find('[data-test="idle-session-dialog"]').exists()).toBe(true);
        });

        it('ends the session as an expiry, not as inactivity, when the cap runs out', async () => {
            withCapIn(3);
            mountDialog();

            await vi.advanceTimersByTimeAsync(4000);

            expect(signalExpired).toHaveBeenCalled();
            expect(signalIdle).not.toHaveBeenCalled();
        });
    });
});
