/**
 * @module
 * Pinia store for the viewer that gates the app: a minimal projection of who is signed in, and the
 * two CASL abilities every screen is gated on. `isAuth` derives from a held session AND a viewer
 * together, never either alone, so a restored-but-not-yet-identified session cannot be read as
 * authenticated.
 *
 * What PROVES a session (a token, a cookie, refresh, idle, sign-out) is not here: a module
 * declares it as its `session` credential, registered below. With none registered the app is
 * a guest everywhere. See `docs/understand/security.md`.
 */

import { ref, shallowRef, computed } from 'vue';
import { defineStore } from 'pinia';
import type { ActionOn, PermissionAction, PermissionSubject } from '@api/permission-vocabulary';
import { createMongoAbility, type MongoAbility, type RawRuleOf } from '@casl/ability';
import { unpackRules, type PackRule } from '@casl/ability/extra';
import type { AxiosError } from 'axios';
import type {
    AxiosResponseErrorBody,
    AxiosResponseErrorData
} from '@/infrastructure/http/types.ts';

/**
 * What a module that owns the sign-in declares to the shell as `AppModule.session`. Each member
 * answers a question the shell asks but cannot answer: the shell only decides WHEN to ask.
 * Declared here, not in the kernel: interceptors and step-up are infrastructure, which
 * may not import the kernel.
 */
export interface SessionCredential {
    /**
     * Puts the credential on the headers of an outgoing request (the bearer header). Called by the
     * request interceptor for every request.
     *
     * @param headers - the request headers, edited in place
     */
    authorize(headers: Record<string, string>): void;
    /**
     * Whether a session is held, in whichever way the deployment keeps one (a token or a cookie).
     */
    hasSession(): boolean;
    /**
     * Rehydrates the session after a reload and loads who it belongs to. Called by the route guard
     * on EVERY navigation, so it must be cheap once the session is known.
     *
     * @returns A promise that resolves once the attempt has settled, quietly if it failed.
     */
    restore(): Promise<void>;
    /**
     * Receives every failure the step-up flow did not take, whatever its status, or with none: on a
     * 401 it may refresh and replay, or end the session. What it does not handle it rejects with
     * `onResponseReject`.
     *
     * @param error - the failed request
     * @param body - its body, already read
     * @returns The replayed response, or the normalized rejection.
     */
    onUnauthorized(
        error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>,
        body: unknown
    ): Promise<unknown>;
    /**
     * Records that this tab made a request the server counts as the person acting.
     */
    noteActivity(): void;
    /**
     * Remembers the visitor's language on their account. Absent when there is nothing to write to.
     *
     * @param locale - the language tag the visitor just chose
     * @returns A promise that resolves once the write settles; never rejects.
     */
    persistLocale?(locale: string): Promise<void>;
}

/**
 * The credential the enabled modules declared, or `undefined` when none did (a guest-only build).
 * A `shallowRef`, so {@link useSessionStore}'s `hasSession` follows a later registration.
 */
const registeredCredential = shallowRef<SessionCredential>();

/**
 * Registers the one credential the shell consults. Called once at boot by the composition root,
 * before the interceptors are installed; a spec registers its own.
 *
 * @param credential - the module's declaration, or `undefined` for none
 */
export const registerSessionCredential = (credential?: SessionCredential): void => {
    registeredCredential.value = credential;
};

/**
 * The credential registered at boot, if any.
 */
export const sessionCredential = (): SessionCredential | undefined => registeredCredential.value;

/**
 * One scope's packed rules, as the ability answers carry them: CASL's tuple, which OpenAPI cannot
 * express, so the loose `unknown[][]` shape.
 */
type PackedRules = unknown[][];

/**
 * The abilities an answer publishes — the two packed-rule lists, the grantable roles and the
 * second-factor flag — in the structural shape the generated `Abilities` also satisfies.
 */
export interface PackedAbilities {
    /**
     * What the caller may do inside this tenant.
     */
    tenant?: PackedRules;
    /**
     * What the caller may do across the installation.
     */
    platform?: PackedRules;
    /**
     * The tenant roles the caller may assign.
     */
    grantableRoles?: string[];
    /**
     * Whether a staff role grants nothing yet, because no authenticator app is armed.
     */
    secondFactorRequired?: boolean;
}

/**
 * Turns one scope's packed rules — the `abilities` wire shape — into the CASL
 * rule objects {@link createMongoAbility} builds an ability from.
 *
 * The cast is the one place this file trusts the contract rather than the compiler: OpenAPI/JSON
 * Schema cannot express CASL's discriminated `[action, subject, conditions?, fields?, inverted?,
 * reason?]` tuple, so the generated `PackedRules` type is the loose `unknown[][]` shape Orval
 * falls back to. `unpackRules`'s own `PackRule<T>` is exactly that tuple, which is what the
 * backend actually sends — a single, named cast to it, rather than laundering the value through
 * `never` twice.
 *
 * @param packed - One scope's rules exactly as the ability endpoint returns them.
 * @returns Unpacked CASL rules, ready for {@link createMongoAbility}.
 */
const unpackAbilityRules = (packed: PackedRules): RawRuleOf<SessionAbility>[] =>
    unpackRules(packed as PackRule<RawRuleOf<SessionAbility>>[]);

/**
 * The ability the store holds: CASL's own typing (an action and a subject), narrowed to the
 * backend's closed lists. A misspelled pair is a compile error; the pair map narrows further, in
 * {@link RoutePermission} and `can()`.
 * https://casl.js.org/v6/en/advanced/typescript
 */
type SessionAbility = MongoAbility<[PermissionAction, PermissionSubject]>;

/**
 * The concrete actions a screen may ask about — generated from `actions:` in the backend's
 * `shared/authorization-keys.generated.yaml`, which `sync:frontend` hands over. `manage` is deliberately
 * absent: no key declares it and there is no wildcard to expand into one, so asking for it always
 * answers no. A screen asks for the action it actually performs.
 */
export type { ActionOn, PermissionAction, PermissionSubject } from '@api/permission-vocabulary';

/**
 * The least the app shell and the guards need to know about the signed-in visitor.
 *
 * Deliberately a minimal projection rather than a domain `User`, which belongs to the module that
 * owns accounts. See `docs/understand/layers.md` for the split.
 */
export interface SessionViewer {
    /**
     * The visitor's own id, as the API knows them.
     */
    id: string;
    /**
     * Their address — what the account menu shows to say who is signed in.
     */
    email: string;
    /**
     * The staff role they hold on this site, by name, e.g. `manager`; the full list is the
     * backend's `shared/rules/authorization-roles.generated.yaml`. Absent for a plain customer: `customer` and
     * `unverified` are computed by the server from `verified`, never stored.
     *
     * It decides nothing: the route guards and the menus ask `can`, and the server re-evaluates
     * every request, so a client that believed itself an admin would still be refused.
     */
    role?: string;
    /**
     * The visitor's own picture, for the avatar the account menu wears — the shell renders it on
     * every page, so it is one of the few user fields the shell genuinely needs rather than one
     * the account module could keep to itself.
     */
    imageUrl?: string;
    /**
     * The small variant of {@link imageUrl}, shown as the avatar's first-paint tier. Absent for a
     * remote image or while a digest job is still pending.
     */
    thumbnailUrl?: string;
    /**
     * Whether the address on file has been proven — `verifiedAt` being set on the record. On a tier
     * with accounts, the verification banner keys on it directly, deliberately not on a permission
     * (an unverified operator on a platform-only site must see it too).
     *
     * Optional rather than required: every real projection (`loadViewer`, `publishViewer`) always
     * sets it, but widening it to required would force `verified: true` onto every other module's
     * `SessionViewer` test double, most of which have nothing to do with verification. `!viewer.verified` reads a missing value as unverified, which is
     * the fail-safe direction for a fixture that never set it on purpose.
     */
    verified?: boolean;
    /**
     * The earliest moment the server can lock this account because its address is not confirmed, ISO
     * 8601. Absent when no lock is planned.
     */
    unverifiedLockAt?: string;
}

/**
 * Store instance: see the module doc above for the `isAuth` derivation rule.
 */
export const useSessionStore = defineStore('session', () => {
    /**
     * The signed-in visitor, as much of them as the shell and the guards are entitled to.
     */
    const viewer = ref<SessionViewer>();

    /**
     * Whether a session is held, in whichever way the registered credential keeps one. `false`
     * with no credential: the app is a guest.
     */
    const hasSession = computed(() => registeredCredential.value?.hasSession() ?? false);

    /**
     * Derives from session AND viewer, not either alone: a session with no viewer is one that has
     * been restored but not yet identified, and treating it as authenticated lets a guard admit
     * someone whose role is still unknown.
     */
    const isAuth = computed(() => hasSession.value && Boolean(viewer.value));

    /**
     * Bumped only when the session died on its own, never on an explicit sign-out.
     * `LayoutDefault.vue` watches this to turn it into a toast and a redirect to login.
     */
    const expiredSignal = ref(0);

    /**
     * Whether the last session ended on a sign-out the server did not confirm (offline, an error).
     * No fresh page is loaded: the module that signs out says so and offers to try again.
     */
    const unconfirmedEnd = ref(false);

    /**
     * Whether a session just ended and a fresh page is on its way, or a sign-out is under way or
     * unfinished. `LayoutDefault.vue` takes the page off the screen meanwhile. Written by
     * `app/router/fresh-page.ts` and the account module's `unfinished-sign-out.ts`.
     */
    const isEnding = ref(false);

    /**
     * Bumped each time the credential lands new rules on a live session. `LayoutDefault.vue`
     * watches it to re-check the page on screen against them.
     */
    const abilitiesSignal = ref(0);

    /**
     * The rules the SERVER enforces, unpacked from the server's `abilities` — one ability per
     * scope, because the model has two worlds and they never merge. `tenant` is what the caller
     * may do inside this tenant; `platform` is what they may do across the installation.
     *
     * Not a copy of the policy — the policy itself, evaluated here. That is the whole point: a
     * client that decides what to render from its own rules keeps a duplicate, and the duplicate
     * drifts silently until somebody is shown a button that answers 403.
     *
     * **It has no authority.** It decides what to RENDER, never what is allowed; every request is
     * re-evaluated server-side. An empty ability — before the fetch lands, or after it fails — is
     * the least-privileged answer, so a slow network greys things out rather than opening them.
     *
     * `shallowRef`, not `ref`: an `Ability` holds its compiled rules in a frozen array, and Vue's
     * deep proxy cannot hand those back unchanged — the read throws. Nothing here mutates an
     * ability anyway; each is replaced wholesale when new rules arrive, which is exactly what a
     * shallow ref is for.
     */
    const tenantAbility = shallowRef<SessionAbility>(createMongoAbility<SessionAbility>());

    /** The caller's rules over the INSTALLATION — health, metrics, the operational audit. Empty for almost everyone. */
    const platformAbility = shallowRef<SessionAbility>(createMongoAbility<SessionAbility>());

    /**
     * The tenant roles this caller may assign through the user writes, as last published by
     * the `abilities` answer — computed by the server's own grant rule, so a role picker built
     * from it offers what the write accepts. Emptied with the rest of the abilities. No authority:
     * the write is re-checked.
     */
    const grantableRoles = ref<string[]>([]);

    /**
     * Whether the caller holds a staff role that grants nothing yet, because no authenticator app is
     * armed — as last published in the `abilities`. The rules above are then the account's
     * customer ones; the shell shows an "enrol to use your staff tools" prompt. Emptied with the rest.
     */
    const secondFactorRequired = ref(false);

    /**
     * Replace both rule sets wholesale with what the server just published.
     *
     * @param rules - the `abilities` the server published (on `GET /account`, a sign-in or a
     *  refresh): the two packed-rule lists, the grantable roles and the second-factor flag; omit
     *  `tenant`/`platform` to empty them
     */
    const setAbilities = (rules: PackedAbilities = {}) => {
        tenantAbility.value = createMongoAbility<SessionAbility>(
            unpackAbilityRules(rules.tenant ?? [])
        );
        platformAbility.value = createMongoAbility<SessionAbility>(
            unpackAbilityRules(rules.platform ?? [])
        );
        grantableRoles.value = rules.grantableRoles ?? [];
        secondFactorRequired.value = rules.secondFactorRequired ?? false;
    };

    /**
     * May this visitor do `action` to `subject`, according to the server's own rules?
     *
     * The one question every guard, nav entry and action button asks — never a role name, so it
     * stays true through any renaming or re-cutting of a role, and never a hand-written list of
     * "what an admin can do", which is the duplicate this whole mechanism exists to delete.
     *
     * Asks BOTH abilities rather than picking one by subject: a subject is declared in exactly one
     * scope (`shared/authorization-keys.generated.yaml`), so at most one of them can ever answer yes, and
     * the alternative is a hand-maintained subject-to-scope table in this repo that would drift
     * from the one in that file. The two rule sets stay separate objects — this asks them in turn,
     * it does not merge them, which is what keeps a tenant rule from satisfying a platform key.
     *
     * Answers `false` for a signed-out visitor without consulting anything: a stranger's rules are
     * the `guest` role's, which is a value in the model, but nothing here is rendered for someone
     * the app has not identified yet.
     *
     * A subject nothing declares matches no rule and answers `false` — the fail-closed direction.
     *
     * @param action - a CASL action: `read`, `create`, `update`, `delete`
     * @param subject - the CASL subject type the key names, e.g. `Note`
     */
    const can = <TSubject extends PermissionSubject>(
        action: ActionOn<TSubject>,
        subject: TSubject
    ): boolean => {
        return (
            isAuth.value &&
            (tenantAbility.value.can(action, subject) || platformAbility.value.can(action, subject))
        );
    };

    /**
     * Records who the token belongs to, with what they may do — the two the server answers
     * together (`GET /account`, a sign-in).
     *
     * They travel together on purpose: a viewer without rules is a shell that hides every
     * control the visitor is entitled to, and the rules are the server's rather than derived from
     * `role` because only the server's own rules say what a name allows.
     *
     * @param nextViewer - The claims projection, or `undefined` to forget it (which also empties
     *  the abilities).
     * @param abilities - The `abilities` that came with it. Omitted where the answer carries none
     *  (a profile write): the rules already held stay.
     */
    const setViewer = (nextViewer?: SessionViewer, abilities?: PackedAbilities) => {
        if (nextViewer) unconfirmedEnd.value = false;
        viewer.value = nextViewer;
        if (!nextViewer) {
            setAbilities();
            return;
        }
        if (abilities) setAbilities(abilities);
    };

    /**
     * Ends the session the way it died on its own, as opposed to an explicit sign-out: bumps
     * {@link expiredSignal}. The credential's own state is cleared by the module that holds it.
     */
    const signalExpired = () => {
        expiredSignal.value += 1;
    };

    /**
     * Tells the shell the rules on a live session just changed.
     */
    const signalAbilitiesChanged = () => {
        abilitiesSignal.value += 1;
    };

    return {
        tenantAbility,
        platformAbility,
        grantableRoles,
        secondFactorRequired,
        setAbilities,
        can,
        hasSession,
        viewer,
        isAuth,
        expiredSignal,
        unconfirmedEnd,
        isEnding,
        abilitiesSignal,
        setViewer,
        signalExpired,
        signalAbilitiesChanged
    };
});
