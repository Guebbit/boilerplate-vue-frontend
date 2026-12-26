/**
 * @module
 * Pinia store (Composition API form) wrapping `useStructureRestApi` for the visitor's own
 * editable record: fetch/update, role self-service, live password change, email verification and
 * account deletion each reuse the shared `selectedIdentifier`/`fetchTarget`/`updateTarget`
 * primitives rather than duplicating request/cache logic per action.
 */
import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useCredentialStore } from './credential.ts';
import { omitNulls, uploadThenClear } from '@/infrastructure/utils/forms.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import type { AxiosRequestConfig } from 'axios';
import type { Account, AccountView } from '@types';
import {
    getAccount as apiGetAccount,
    requestAccountDelete as apiRequestAccountDelete,
    restoreAccount as apiRestoreAccount,
    updateAccount as apiUpdateAccount,
    updateAccountWithMultipart as apiUpdateAccountWithMultipart,
    requestEmailChange as apiRequestEmailChange,
    cancelPendingEmailChange as apiCancelPendingEmailChange,
    resendPendingEmail as apiResendPendingEmail,
    changePassword as apiChangePassword,
    confirmEmailVerification as apiConfirmEmailVerification,
    confirmEmailChange as apiConfirmEmailChange,
    undoEmailChange as apiUndoEmailChange,
    requestAccountExport as apiRequestAccountExport,
    getAccountExport as apiGetAccountExport,
    downloadAccountExport as apiDownloadAccountExport
} from '@api';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import {
    useAnalyticsConsentStore,
    isAnalyticsConsentEnabled
} from '@/infrastructure/analytics-consent.ts';
import { warn } from '@/infrastructure/utils/logger.ts';
import { rethrowUnlessAbsent } from '@/infrastructure/utils/errors.ts';
import { isObjectRecord } from '@/infrastructure/http/envelope.ts';
import type { AxiosRequestConfigWithRetry } from '@/infrastructure/http/types.ts';

/**
 * Which `isLoading`/mutation key `updateProfile` runs under: one per avatar path, and `save` for
 * an ordinary field save (the profile form's submit button).
 *
 * @param imageUpload - The picked file, when the call carries one.
 * @param imageUrl - The record's picture field, `null` when the call is a removal.
 * @returns The bucket key.
 */
const updateLoadingKey = (imageUpload?: File, imageUrl?: null): string[] => {
    if (imageUpload) return ['avatar-upload'];
    // `null` is the removal — the contract's `minLength: 1` refuses `''`.
    return imageUrl === null ? ['avatar-remove'] : ['save'];
};

/**
 * The visitor's own editable record, and every operation on it: fetch/update, the avatar upload
 * and removal, the live password change, email verification, the email change (confirm, undo,
 * resend, cancel), account deletion and the data export.
 *
 * Separate from `session`, which holds the minimal `{ id, email, role, … }` projection the shell
 * and the guards need. This store holds the whole `Account` — the split `docs/understand/layers.md`
 * describes.
 *
 * Deliberately NOT here: establishing or ending a session (`stores/auth.ts`'s `useAccountAuthStore`), and
 * the device-session list / address book, each owned by the component that renders it
 * (`stores/sessions.ts`'s `useAccountSessionsStore`, the `addresses` module's `useAddressesStore`).
 * Why this domain is split this many ways: the modules page.
 *
 * @see docs/understand/modules.md
 */
export const useAccountProfileStore = defineStore('account-profile', () => {
    /**
     * The session store, whose token and viewer this store writes.
     */
    const session = useSessionStore();

    /**
     * The credential store: the idle clock a profile answer carries, and the session's end.
     */
    const credential = useCredentialStore();

    /**
     * The toolkit's REST slice, with `selectedRecord` renamed to `profile`: there is only ever
     * one record here, and it is the visitor's own. `isLoading` backs the two avatar computeds.
     */
    const {
        selectedIdentifier,
        resetAll: resetRecord,
        selectedRecord: profile,
        loading,
        isLoading,
        fetchAny,
        fetchTarget,
        updateTarget
    } = useStructureRestApi<Account, string>({
        resourceKey: 'account-profile',
        queryClient
    });

    /**
     * Drops the cached record and the account's consent answer with it: once the record is gone
     * the banner follows the guest cookie again.
     */
    const resetAll = () => {
        resetRecord();
        useAnalyticsConsentStore().setAccountChoice(undefined);
    };

    /**
     * Push what the shell and the guards are allowed to know into the session store.
     *
     * Called on every path that learns the visitor's identity, so that `isAuth` and the rules the
     * guards read never lag behind the record this store holds.
     *
     * @param user - The freshly loaded or updated account record.
     * @param answer - The `abilities` and `activity` the same answer carried (`GET /account`, a
     *  sign-in). Omitted for a write's answer, which carries none: the rules held stay.
     */
    const publishViewer = (
        user?: Account,
        answer?: Pick<AccountView, 'abilities' | 'activity'>
    ) => {
        if (answer) credential.applyActivity(answer.activity);
        session.setViewer(
            user && {
                id: user.id,
                email: user.email,
                // Absent for a plain customer: only a staff role is ever stored.
                role: user.role,
                imageUrl: user.imageUrl,
                // Absent means unverified: the backend sends the field only once it's set.
                verified: user.verifiedAt !== undefined
            },
            answer?.abilities
        );
    };

    /**
     * Whether this store instance has already tried syncing a guest's cookie-held consent
     * choice onto a freshly-authenticated account (see {@link syncGuestAnalyticsConsent}). Set
     * BEFORE the sync's own `PATCH /account` call, not after it resolves — so a slow request, or
     * one that somehow answers with `analyticsConsent` still absent, can never be retried by a
     * later `fetchProfile` in the same session and loop.
     */
    const guestConsentSyncSettled = ref(false);

    /**
     * Loads the authenticated user's profile and applies their analytics
     * consent answer to the trackers.
     *
     * Requires authentication, but an expired or missing access token triggers
     * an automatic refresh (using the jwt refresh cookie) and a retry.
     *
     * @param forced - Bypass the store cache and always hit the API.
     * @param known - The account view a sign-in already answered with: adopted as if just read,
     *  so a sign-in costs no `GET /account`.
     * @returns A promise resolving with the profile, or `undefined` when the
     *  response carries no payload, or when the person it was asked for left meanwhile (nothing
     *  is stored, no tracker moves).
     */
    const fetchProfile = (forced = false, known?: AccountView) => {
        /**
         * Who was signed in when the read went out. `undefined` (nobody yet, a signup that sets no
         * viewer) never guards: that answer is the one that publishes the viewer.
         */
        const asked = session.viewer?.id;
        return fetchTarget(
            () =>
                (known ? Promise.resolve(known) : apiGetAccount()).then((view) => {
                    // A late answer for a person who has since left is nobody's: drop it whole.
                    if (!known && asked !== undefined && session.viewer?.id !== asked)
                        return undefined;
                    /**
                     * The cached record is the writable `Account`; the view's two extra members
                     * belong to the session store, and a `PUT` must never send them back.
                     */
                    const { abilities, activity, ...payload } = view;
                    // to handle single-target stores we just need to select the correct identifier
                    selectedIdentifier.value = payload.id;
                    /**
                     * Both trackers follow the visitor's own analytics consent, checked fresh on
                     * every fetch — this store also refetches right after a consent toggle
                     * (`updateProfile`), which is what turns a withdrawal into a pause.
                     */
                    const obs = useObservabilityStore();
                    const consent = useAnalyticsConsentStore();
                    // First, so the effective answer below already holds the account's own.
                    consent.setAccountChoice(payload.analyticsConsent);
                    // The account's own answer rules Umami while signed in, over the guest cookie.
                    obs.setUmamiConsent(consent.effectiveAnswer);
                    obs.setFaroConsent(payload.analyticsConsent === true);
                    /**
                     * Keep the shell's projection in step with the record just loaded, rules
                     * included: a screen that renders before them hides what it should show.
                     */
                    publishViewer(payload, { abilities, activity });
                    return payload;
                }),
            undefined,
            { forced }
        ).then((payload) => {
            /**
             * Outside `fetchTarget`'s own callback on purpose: `syncGuestAnalyticsConsent` may
             * call `updateProfile`, which calls back into THIS function — nesting that inside the
             * callback `fetchTarget` is still tracking as in-flight would re-enter its own loading
             * state before it ever settles.
             */
            if (!payload) return payload;
            return syncGuestAnalyticsConsent(payload).then(() => payload);
        });
    };

    /**
     * Forces a profile reload and drops its value: the tail of a write that only needs the store
     * fresh. A named step so the write wrappers stay inside the nesting cap.
     *
     * @returns A promise resolving once the profile is refetched.
     */
    const refetchProfile = () => fetchProfile(true).then(() => undefined);

    /**
     * Passes a write's answer through after reading the profile again: an `/account` sub-action
     * drops the tag held for the record (`infrastructure/http/etag.ts`), and the consent `PATCH`
     * after it would otherwise go out with no `If-Match`.
     *
     * @param answer - What the write answered, handed back untouched.
     * @returns A promise resolving with `answer` once the profile is refetched.
     */
    const withFreshProfile = <T>(answer: T): Promise<T> => refetchProfile().then(() => answer);

    /**
     * {@link refetchProfile}, but only for a signed-in tab: the public email links may be followed
     * by a visitor who holds no session here.
     *
     * @returns A promise resolving once the profile is refetched, or at once when signed out.
     */
    const refetchProfileIfSignedIn = () => (session.isAuth ? refetchProfile() : undefined);

    /**
     * What a profile write may carry: the record's own fields, widened where the wire accepts
     * `null` (a clear) but the local `Account` never holds one.
     */
    type ProfileWrite = Partial<
        Omit<Account, 'email' | 'imageUrl' | 'locale' | 'phone' | 'website'>
    > & {
        imageUrl?: null;
        locale?: string | null;
        phone?: string | null;
        website?: string | null;
    };

    /**
     * The local cache patch for a profile write: the sent fields, minus any that carry `null`.
     *
     * @param userData - What the caller passed to {@link updateProfile}, `imageUpload` removed.
     * @returns A `Partial<Account>` safe to merge into the cached record.
     */
    const optimisticPatch = ({
        locale,
        phone,
        website,
        imageUrl,
        ...rest
    }: ProfileWrite): Partial<Account> => ({
        ...rest,
        ...omitNulls({ locale, phone, website, imageUrl }, [
            'locale',
            'phone',
            'website',
            'imageUrl'
        ])
    });

    /**
     * Updates the current user's own profile through `PATCH /account` — a PATCH merges what it
     * sends, so a field the caller leaves out stays as it is (a `PUT /account` would clear every
     * field left out instead, RFC 9110 §9.3.4).
     *
     * Its own endpoint, not `PATCH /users/{id}`: the users writes sit behind the admin guard, and
     * routing self-service through them answered every non-admin a 403 — the bug this store
     * shipped until the API grew the self-service route. The payload is deliberately what a user
     * owns: no `password` (that is {@link changePassword}, which proves the current one) and no
     * role or account state. The email is not a field here: it starts at
     * {@link requestEmailChange}, behind a step-up of its own.
     *
     * @param userData - Fields to change; `username`, `locale`, `imageUrl`, `phone`,
     *  `website` and `analyticsConsent` are sent. An `imageUpload` switches the call to
     *  `multipart/form-data` — the `{ imageUpload, ...rest }` split `modules/users/store.ts`
     *  already has for the admin form,
     *  one shape for both call sites. `imageUrl` and `imageUpload` are mutually exclusive in
     *  practice, and only `ProfileAvatar.vue` ever sets either: its remove button sends
     *  `imageUrl: null` alone (never `''` — the contract's own `minLength: 1` refuses that with a
     *  422), its picker sends `imageUpload` alone. `Profile.vue`'s own details form must send
     *  neither: re-sending the already-loaded `imageUrl` there would overwrite a concurrent avatar
     *  change and orphan the file it just uploaded. `imageUrl` widens past `Partial<Account>`'s own
     *  (read-shape, non-null) type for exactly this: the write contract allows `null`, the record
     *  itself never reads back as one. `phone` and `website` widen the same way: `null` clears
     *  them, and `Profile.vue` sends it for a field the visitor emptied.
     * @param options - Per-call axios overrides, forwarded to `orvalMutator` —
     *  `ProfileAvatar.vue` passes `onUploadProgress` through it.
     * @returns A promise resolving with the updated profile, rejected with an
     *  `invalid user` error when no profile is selected.
     */
    const updateProfile = (
        { imageUpload, ...userData }: ProfileWrite & { imageUpload?: File } = {},
        options?: AxiosRequestConfig
    ) => {
        if (!selectedIdentifier.value) return Promise.reject(new Error('invalid user'));
        // Who was signed in when the write went out: its answer is dropped for anyone else.
        const asked = session.viewer?.id;
        /**
         * Listed field by field rather than spread: a `Partial<Account>` can carry `role`,
         * `verifiedAt` or `deletedAt`, and none of those is a user's to send. The two branches
         * differ only in how the picture travels.
         */
        const fields = {
            username: userData.username,
            locale: userData.locale,
            phone: userData.phone,
            website: userData.website,
            analyticsConsent: userData.analyticsConsent
        };
        /**
         * `in`, not a truthiness check: a caller that means to CLEAR the image passes
         * `imageUrl: null`, a present key with a falsy value. Only `Profile.vue`'s details form
         * omits the key outright, which is what keeps its save from re-sending a stale image.
         */
        const withImageUrl =
            'imageUrl' in userData ? { ...fields, imageUrl: userData.imageUrl } : fields;
        return updateTarget(
            () =>
                (imageUpload
                    ? // A clear cannot ride a multipart part: it follows as a JSON PATCH.
                      uploadThenClear(
                          fields,
                          (rest) =>
                              apiUpdateAccountWithMultipart({ ...rest, imageUpload }, options),
                          (clears) => apiUpdateAccount(clears, { signal: options?.signal })
                      )
                    : apiUpdateAccount(withImageUrl, options)
                ).then((data) => {
                    // The projection must not lag the record — same rule as fetchProfile.
                    if (asked === undefined || session.viewer?.id === asked) publishViewer(data);
                    return data;
                }),
            /**
             * The new imageUrl comes back from the API; a Blob has no business in store state.
             * `null` (image, phone, website) is dropped from this OPTIMISTIC patch only — the
             * toolkit's `Partial<Account>` (the record's read shape) never carries a null, and the
             * refetch right below corrects the visible state within one round trip regardless.
             */
            optimisticPatch(userData),
            selectedIdentifier.value,
            /**
             * One action, two avatar buttons: each path gets its own bucket key so the picker
             * and the remove button spin one at a time. `imageUrl: null` is the removal.
             */
            { key: updateLoadingKey(imageUpload, userData.imageUrl) }
        ).then((result) =>
            /*
             * Refetch rather than trust the local patch: `updateTarget` merges what was SENT, and
             * the server writes facts the patch never carried — a new `pendingEmail`, a processed
             * avatar digest. One extra GET per profile save, for a store that never invents state.
             * Skipped when the person left meanwhile: as a guest it would be a 401, as another
             * person it would read their record into this one's save.
             */
            asked === undefined || session.viewer?.id === asked
                ? fetchProfile(true).then(() => result)
                : result
        );
    };

    /**
     * The one place a guest's cookie-held consent choice crosses over into the account —
     * a no-op unless ALL of: Umami is configured (so consent is asked at all), this account
     * has never recorded a preference of its own (`analyticsConsent` absent — signup always sends
     * one, so this is an OAuth signup or an admin-created account), the browser holds an answered
     * guest cookie, and this store has not already tried the sync this session.
     *
     * @param payload - The freshly loaded profile — read, never mutated, by `fetchProfile`.
     * @returns A promise resolving once the sync (if any) settles; `updateProfile`'s own refetch
     *  reruns this function too, where the now-defined `analyticsConsent` short-circuits it.
     */
    const syncGuestAnalyticsConsent = (payload: Account): Promise<unknown> => {
        if (
            guestConsentSyncSettled.value ||
            !isAnalyticsConsentEnabled() ||
            payload.analyticsConsent !== undefined
        )
            return Promise.resolve();
        const guestChoice = useAnalyticsConsentStore().choice;
        if (guestChoice === 'unknown') return Promise.resolve();
        guestConsentSyncSettled.value = true;
        return updateProfile({ analyticsConsent: guestChoice === 'granted' });
    };

    /**
     * Starts an email change through its own door — `POST /account/email-change`. The new address
     * is parked in `pendingEmail` (`email` and the verification state stay untouched until
     * `POST /account/email-change/confirm` proves it), and the old address is mailed a notice, with
     * an undo link only when it was proved. The door always asks for a fresh session (an armed
     * account also for a code), so a stale one rejects with `REAUTH_REQUIRED`, which the shell's
     * step-up dialog answers before the call is retried.
     *
     * @param email - The address to move the account to.
     * @returns A promise resolving once the request is accepted and the profile refetched, so
     *  `pendingEmail` shows. A 409 (`EMAIL_ALREADY_CURRENT`, `EMAIL_CHANGE_FROZEN`,
     *  `EMAIL_CHANGE_ALREADY_PENDING`, `EMAIL_ALREADY_USED`) or a 429 (`EMAIL_CHANGE_TOO_SOON`)
     *  rejects instead.
     */
    const requestEmailChange = (email: string) =>
        fetchAny(
            () => apiRequestEmailChange({ email }).then(refetchProfile),
            // The same bucket as the resend and cancel buttons: one email change in flight at a time.
            { key: ['pending-email', useSessionStore().viewer?.id ?? 'guest'], forced: true }
        );

    /**
     * Cancels a pending email change, through the endpoint dedicated to it — `DELETE
     * /account/email-change`. Asking for the current address is a 409, not a cancel, so nothing
     * else drops a change in flight by accident; this is the only thing that does.
     *
     * @returns A promise resolving once the change is discarded and the profile refetched.
     */
    const cancelPendingEmailChange = () =>
        fetchAny(
            () => apiCancelPendingEmailChange().then(refetchProfile),
            /**
             * Own bucket so the Resend/Cancel buttons spin apart from the form; `forced` skips the
             * keyed cache a write must never be served from.
             */
            { key: ['pending-email', useSessionStore().viewer?.id ?? 'guest'], forced: true }
        );

    /**
     * Asks for the pending email change's confirmation link to be mailed again, through `POST
     * /account/email-change/resend`. The backend mails the NEW address only and revokes the link
     * already delivered, so exactly one stays live. Nothing about the profile changes, but the
     * write drops the tag held for `/account`, so the profile is read again to hand it back.
     *
     * @returns The server's own resend cooldown in seconds, for the button to count down (0 when
     *  nothing was pending). A 429 inside the cooldown rejects instead; its `retryAfter` is the
     *  same number, read by `emailVerifyResendRetryAfter`.
     */
    const resendPendingEmail = (): Promise<number> =>
        fetchAny(() => apiResendPendingEmail().then(withFreshProfile), {
            key: ['pending-email', useSessionStore().viewer?.id ?? 'guest'],
            forced: true
        }).then((payload) => payload?.resendAfter ?? 0);

    /**
     * Changes the password of the LIVE session by proving the current one — no email round-trip,
     * unlike the reset flow.
     *
     * The API revokes every OTHER session on success and answers with a fresh access token for
     * THIS one (plus fresh session cookies), so the token is adopted here the way login adopts
     * its own — without it, this session would be living on borrowed time. No `remember` is sent:
     * the API keeps the session's persistence itself, and a password change is not the place to
     * rewrite the visitor's remember-me choice.
     *
     * @param currentPassword - The credential being replaced.
     * @param password - The new password.
     * @param passwordConfirm - Its confirmation.
     * @returns A promise resolving once the API accepts the change and the fresh token is stored.
     * @throws {Error} `REAUTH_VIEWER_CHANGED` when another person (or nobody) is signed in by the
     *  time the answer lands: the token is not adopted.
     */
    const changePassword = (currentPassword: string, password: string, passwordConfirm: string) => {
        const asked = session.viewer?.id;
        return fetchAny(() =>
            apiChangePassword({ currentPassword, password, passwordConfirm })
                .then((data) => {
                    if (session.viewer?.id !== asked) throw new Error('REAUTH_VIEWER_CHANGED');
                    credential.adoptSession(data);
                })
                .then(refetchProfile)
        );
    };

    /**
     * Spends the emailed verification token. Public — the visitor following the link is not
     * necessarily signed in — so the profile is refetched only when a session exists, to pull
     * the freshly verified record into the store.
     *
     * @param token - One-time token from the email link.
     * @returns A promise resolving once the address is verified.
     */
    const confirmEmailVerification = (token: string) =>
        fetchAny(() => apiConfirmEmailVerification({ token }).then(refetchProfileIfSignedIn));

    /**
     * Asks quietly whether this tab's session is still alive, after a call that ended every session
     * of an account that may be this one or, in a shared browser, somebody else's. Over: it ends
     * here too, with no "session expired". Alive: nothing changes for them.
     *
     * @returns A promise resolving once it is known; at once when signed out.
     */
    const endSessionIfOver = (): Promise<void> | undefined => {
        if (!session.isAuth) return;
        // `_refreshed` keeps a 401 from the refresh and from the notice (`session-refresh.ts`).
        const quietly: AxiosRequestConfigWithRetry = { _refreshed: true };
        return apiGetAccount(quietly).then(
            () => undefined,
            (error: unknown) => {
                // Any other failure says nothing about the session: the next request will.
                if (isObjectRecord(error) && error.status === 401) endLocalSession();
            }
        );
    };

    /**
     * Spends the emailed email-change token — the other half of `updateProfile`'s `pendingEmail`
     * flow, proving the NEW address rather than the account's original one. Public, like
     * {@link confirmEmailVerification}: the link arrives by email and the visitor following it is
     * not necessarily signed into the session that requested the change. The server ends every
     * session of the account, usually this tab's too ({@link endSessionIfOver}).
     *
     * Whoever is signed in is touched first: the confirm takes no sign-in, so it renews no
     * access token, and the question after it cannot.
     *
     * @param token - One-time token from the email-change link.
     * @returns A promise resolving once the address has swapped in.
     */
    const confirmEmailChange = (token: string) =>
        fetchAny(() =>
            (session.isAuth ? credential.touchSession() : Promise.resolve())
                .then(() => apiConfirmEmailChange({ token }))
                .then(endSessionIfOver)
        );

    /**
     * Spends the undo link mailed to the OLD address when an email change was requested — public,
     * the token is the credential. The server cancels a pending change or restores the previous
     * address and ends every session, so there is nothing to refetch: this tab's own session is
     * torn down locally too (it is dead server-side). The password is gone as well: the person
     * first chooses a new one from the mailed link, then signs in.
     *
     * @param token - One-time token from the undo link.
     * @returns A promise resolving once the change is undone.
     */
    const undoEmailChange = (token: string) =>
        fetchAny(() => apiUndoEmailChange({ token }).then(endLocalSession));

    /**
     * A session that died on its own leaves the last person's record in the cache, and the shell
     * is about to re-run the route guard: drop it so nothing of theirs can flash.
     */
    watch(
        () => session.expiredSignal,
        () => {
            resetAll();
        }
    );

    /**
     * Persists a consent answer to the account; a failed save is logged, never thrown, because the
     * banner has already closed.
     *
     * @param granted - `true` for grant, `false` for deny.
     */
    const saveAnalyticsConsent = (granted: boolean) => {
        updateProfile({ analyticsConsent: granted }).catch((error: unknown) => {
            warn('analytics consent was not saved to the account', error);
        });
    };

    /**
     * The consent banner's buttons (and the "Privacy choices" link) answer for the account while
     * signed in: persist the answer, whose refetch re-applies Umami and the account choice.
     */
    useAnalyticsConsentStore().$onAction(({ name, after }) => {
        if ((name !== 'grant' && name !== 'deny') || !session.isAuth) return;
        after(() => {
            saveAnalyticsConsent(name === 'grant');
        });
    });

    /**
     * Drops the cached record and the session it belongs to. Used once the account itself is
     * gone — a cache that survived would let a stale profile flash before the guard redirects.
     */
    const clearSession = () => {
        resetAll();
        credential.clearSession();
    };

    /**
     * Local teardown once the server has ended every session of this account (a deletion, an
     * email-change undo, a password reset): consent answer, cached record and session.
     */
    const endLocalSession = () => {
        // Back to the guest cookie's answer: the account's no longer applies.
        useAnalyticsConsentStore().setAccountChoice(undefined);
        useAnalyticsConsentStore().syncTracker();
        clearSession();
    };

    /**
     * Locks the account and schedules its erasure (`DELETE /account`). The server ended every
     * session in the same write, so the local one is dropped here too; the answer carries the date
     * the account is erased on unless it is restored first.
     *
     * @returns A promise resolving with the two dates, once the local session is gone.
     */
    const requestAccountDelete = () =>
        fetchAny(() => apiRequestAccountDelete().then((data) => data)).then((schedule) => {
            /**
             * After the call settles, not inside it: tearing the session down clears the query
             * cache the call is still running under, which drops its answer.
             */
            endLocalSession();
            return schedule;
        });

    /**
     * Asks for a copy of everything the API holds for the visitor's own account (what every
     * installed module holds about it — GDPR Art. 15/20). The API builds it in the background
     * and mails a link, so this resolves as soon as the request is queued.
     *
     * `POST /account/export` demands a FRESH session rather than a request body. This action does
     * not handle that itself: an expired session falls through the step-up interceptor
     * (`infrastructure/http/step-up.ts`), which prompts for the password and retries transparently.
     *
     * @returns A promise resolving with the export, which is `building` until the job settles.
     */
    const requestAccountExport = () =>
        fetchAny(() => apiRequestAccountExport().then(withFreshProfile));

    /**
     * Where the caller's export stands: `building`, `ready` (with `expiresAt`) or `failed`. A
     * session is enough, no fresh one: it holds dates and a state, no personal data.
     *
     * @returns A promise resolving with the export, or `undefined` when there is none (never asked
     *  for, deleted, or past its retention).
     */
    const fetchAccountExport = () =>
        fetchAny(() =>
            apiGetAccountExport().catch((error: unknown) => {
                rethrowUnlessAbsent(error, 404);
                return undefined;
            })
        );

    /**
     * Downloads the caller's finished export (an account has one) — the page the mailed link opens calls this. Same fresh-session
     * rule as the request, handled the same way. The answer is the file itself, named by the server.
     *
     * Asked for as a blob: the contract types the body as the export document, but the file the
     * browser saves is the server's bytes under the server's `Content-Disposition` name, so the
     * HTTP layer hands it over as a `File`. Anything else is not a download and is dropped.
     *
     * @returns A promise resolving with the export file; a `404` (not yours, not `ready`, past
     *  its retention, or its file missing) rejects.
     */
    const downloadAccountExport = () =>
        fetchAny(() => apiDownloadAccountExport({ responseType: 'blob' })).then(
            (answer): File | undefined => (answer instanceof File ? answer : undefined)
        );

    /**
     * Cancels a scheduled account deletion with the mailed link's one-time token. It signs nobody
     * in — holding the mailbox is not a login — so the visitor lands on the login page after it.
     *
     * @param token - Restore token received by email.
     * @returns A promise resolving once the deletion is canceled.
     */
    const restoreAccount = (token: string) => fetchAny(() => apiRestoreAccount({ token }));

    /**
     * Whether a picked avatar is being uploaded.
     */
    const uploadingAvatar = computed(() => isLoading(['avatar-upload']));

    /**
     * Whether the stored avatar is being removed.
     */
    const removingAvatar = computed(() => isLoading(['avatar-remove']));

    /**
     * Whether the profile form's details are being saved.
     */
    const savingProfile = computed(() => isLoading(['save']));

    /**
     * Whether a pending email change is being resent or canceled.
     */
    const changingPendingEmail = computed(() => isLoading(['pending-email']));

    return {
        profile,
        savingProfile,
        changingPendingEmail,
        uploadingAvatar,
        removingAvatar,
        loading,
        resetAll,
        fetchProfile,
        updateProfile,
        requestEmailChange,
        cancelPendingEmailChange,
        resendPendingEmail,
        changePassword,
        confirmEmailVerification,
        confirmEmailChange,
        undoEmailChange,
        requestAccountDelete,
        restoreAccount,
        endLocalSession,
        requestAccountExport,
        fetchAccountExport,
        downloadAccountExport
    };
});
