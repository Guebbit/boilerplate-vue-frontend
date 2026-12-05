/**
 * `ReauthDialog.vue` when the person changes while their proof is out: A submits, the viewer
 * becomes B, B's own prompt opens and B starts typing, and only then A's answer lands. It was
 * never B's, so it must neither show a message in B's prompt nor clear what B typed.
 *
 * Needs the REAL reauth store (it is what refuses A's answer once B is there), so only `@api` is
 * mocked, as `reauth.spec.ts` does; `reauth-dialog.spec.ts` mocks the store and cannot see this.
 * A real `VDialog` and an identity `t`, as `reauth-dialog-error-message.spec.ts`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import * as schemas from '@api/schemas';
import ReauthDialog from '../components/ReauthDialog.vue';
import { useReauthStore } from '../stores/reauth.ts';
import { useReauthPromptStore } from '@/infrastructure/http/reauth-prompt.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import vuetify from '@/ui/vuetify';

// Deliberately untyped: the mock returns case-by-case fixture shapes the generated types refuse.
const reauthMock = vi.fn();

vi.mock('@api', () => ({
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    reauth: (body: unknown) => reauthMock(body),
    getReauthMethods: () => Promise.resolve({ methods: ['password'] }),
    sendReauthCode: () => Promise.resolve({ resendAfter: 0 })
}));

/**
 * Identity `t`: the assertions read dictionary KEYS, not a translation that changes with the locale.
 */
vi.mock('vue-i18n', async (importOriginal) => ({
    ...(await importOriginal<typeof import('vue-i18n')>()),
    useI18n: () => ({ t: (key: string) => key })
}));

/** The person who submits the proof. */
const A = { id: 'A', email: 'a@x.test' };

/** The person who takes over from {@link A}, and types into the next prompt. */
const B = { id: 'B', email: 'b@x.test' };

/**
 * The password `<input>`, once the dialog has rendered its form.
 *
 * @throws {Error} Before the dialog has rendered its form.
 */
const passwordInput = (): HTMLInputElement => {
    const input = document.querySelector<HTMLInputElement>(
        '[data-test=reauth-dialog-password] input'
    );
    if (!input) throw new Error('the dialog has not rendered its form yet');
    return input;
};

/**
 * Types a password and submits the form.
 *
 * @param password - what the person types
 */
const submitPassword = (password: string) =>
    vi
        .waitFor(passwordInput)
        .then((input) => new DOMWrapper(input).setValue(password))
        .then(() => new DOMWrapper(document.querySelector('form')).trigger('submit'));

/**
 * Runs the case up to the point where A's answer is still out: A submitted, B is the viewer, B's
 * own prompt is open and B has typed.
 *
 * @param answer - the call A's submit is waiting on; the case settles it afterwards
 * @returns A promise resolving once B has typed.
 */
const withBTyping = (answer: PromiseWithResolvers<unknown>) => {
    const pinia = createPinia();
    setActivePinia(pinia);
    reauthMock.mockReturnValue(answer.promise);
    useSessionStore().setViewer(A);
    useReauthPromptStore()
        .requestStepUp()
        .catch(() => undefined);
    mount(ReauthDialog, { attachTo: document.body, global: { plugins: [pinia, vuetify] } });

    return submitPassword('a-password')
        .then(() => {
            // The person leaves: the prompt closes (the hook), then B's own challenge opens one.
            useSessionStore().setViewer(B);
            return vi.waitFor(() => expect(useReauthPromptStore().isOpen).toBe(false));
        })
        .then(() => {
            useReauthPromptStore()
                .requestStepUp()
                .catch(() => undefined);
            return vi.waitFor(passwordInput);
        })
        .then((input) => new DOMWrapper(input).setValue('b-typed'));
};

/**
 * Waits for A's call to settle and the dialog's own handler to run after it.
 *
 * @returns A promise resolving once nothing of A's is left in flight.
 */
const afterAnswer = () =>
    vi.waitFor(() => expect(useReauthStore().reauthing).toBe(false)).then(() => flushPromises());

/**
 * What B's prompt shows once A's answer has landed: whether it is still open, what B typed, and
 * whether it carries a message that was never B's.
 */
const bsPrompt = () => ({
    open: useReauthPromptStore().isOpen,
    typed: passwordInput().value,
    showsRawError: document.body.textContent.includes('REAUTH_VIEWER_CHANGED'),
    showsWrongPassword: document.body.textContent.includes('reauth-dialog.error-wrong-password')
});

/** The state B's prompt must be in, whichever way A's answer landed. */
const UNTOUCHED = { open: true, typed: 'b-typed', showsRawError: false, showsWrongPassword: false };

beforeEach(() => {
    reauthMock.mockReset();
});

afterEach(() => {
    document.body.replaceChildren();
});

describe('ReauthDialog — an answer for the person who left', () => {
    it("leaves B's prompt open, silent and untouched when A's proof succeeds", () => {
        const answer = Promise.withResolvers<unknown>();

        return withBTyping(answer)
            .then(() => {
                answer.resolve(contractResponse(schemas.ReauthResponse, { token: 'a-fresh' }));
                return afterAnswer();
            })
            .then(() => {
                expect(bsPrompt()).toEqual(UNTOUCHED);
            });
    });

    it("leaves B's prompt open, silent and untouched when A's proof is refused (422)", () => {
        const answer = Promise.withResolvers<unknown>();

        return withBTyping(answer)
            .then(() => {
                answer.reject({ status: 422 });
                return afterAnswer();
            })
            .then(() => {
                expect(bsPrompt()).toEqual(UNTOUCHED);
            });
    });
});
