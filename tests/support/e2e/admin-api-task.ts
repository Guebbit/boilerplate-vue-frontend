/**
 * One authenticated admin API call, made from Node.
 *
 * Registered as the `adminApi` task in `cypress.config.ts` and used by `fixtures.ts` to provision
 * the subjects a spec needs. It runs OUTSIDE the browser: a plain fetch shares nothing with the
 * page, so the key the page holds in its `sessionStorage` is left untouched.
 *
 * The empty tier has one sign-in, the shared admin key, sent as the bearer on every call: there
 * is no login to make and no token to keep. `forgetAdminTokens` is a no-op, so `cypress.config.ts`
 * is the same on every tier.
 */

import { randomUUID } from 'node:crypto';

export interface AdminApiRequest {
    apiUrl: string;
    path: string;
    method: string;
    /** The shared admin key, as the scenario description published it. */
    adminKey: string;
    body?: Record<string, unknown>;
}

/** Headers every JSON request here sends. */
const jsonHeaders = { 'Content-Type': 'application/json' };

/** A parsed answer: the payload, or the `title`/`detail`/`errors` a refusal carries. */
type Payload<T> = T & { title?: string; detail?: string; errors?: unknown };

/**
 * The envelope both paired backends answer with; `data` is the payload the caller wants.
 *
 * A refusal's `errors` ride along in the thrown message: a bare "Unprocessable Entity" does not say
 * whether a URL, a cap or a field was refused, and a run that fails once cannot be asked again.
 */
const unwrap = <T>(response: Response, context: string): Promise<T> =>
    /**
     * A body-less answer (204, or the 202 `POST /tasks` gives) has nothing to parse; the resource
     * itself is the payload of every other success.
     */
    response
        .text()
        .then((text): Payload<T> | undefined =>
            // Narrowed from `any` to what the envelope can carry: nothing else reads this body.
            text === '' ? undefined : (JSON.parse(text) as Payload<T>)
        )
        .then((payload) => {
            if (!response.ok)
                throw new Error(
                    `adminApi: ${context} answered ${String(response.status)} — ${payload?.title ?? 'no title'}: ${payload?.detail ?? 'no detail'}` +
                        (payload?.errors === undefined ? '' : ` ${JSON.stringify(payload.errors)}`)
                );
            return payload as T;
        });

/**
 * One authenticated fetch, as the backend answered it.
 *
 * @param request - the call
 * @param token - the bearer to send
 */
const sendWith = (
    { apiUrl, path, method, body }: AdminApiRequest,
    token: string
): Promise<Response> =>
    fetch(`${apiUrl}${path}`, {
        method,
        headers: {
            ...jsonHeaders,
            Authorization: `Bearer ${token}`,
            /**
             * A fresh key on every write: the do-not-retry routes (refund, ship, stock receipt and
             * adjustment) refuse a request without one, and any other route ignores it.
             */
            ...(method === 'GET' ? {} : { 'Idempotency-Key': randomUUID() })
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    });

/**
 * Cypress task: one authenticated call to the backend API with the admin key, resolving the
 * unwrapped `data` payload.
 */
export const adminApi = <T>(request: AdminApiRequest): Promise<T | null> =>
    sendWith(request, request.adminKey).then((response) =>
        /**
         * A task must resolve to something serialisable, and `undefined` makes Cypress fail the
         * command — so a body-less answer (DELETE) becomes null rather than nothing.
         */
        unwrap<T>(response, `${request.method} ${request.path}`).then((data) => data ?? null)
    );

/**
 * Cypress task: one call with no credential, made from Node. `cy.request` would carry the
 * browser's session cookie in cookie mode, so a "guest" check through it is not a guest.
 * Resolves the status, the parsed body (`null` when the answer is not JSON) and the response
 * headers (names lower-cased). `headers` are sent as given, e.g. an `Accept-Language`.
 */
export const guestApi = ({
    apiUrl,
    path,
    method = 'GET',
    headers
}: {
    apiUrl: string;
    path: string;
    method?: string;
    headers?: Record<string, string>;
}): Promise<{ status: number; body: unknown; headers: Record<string, string> }> =>
    fetch(`${apiUrl}${path}`, { method, headers }).then((response) =>
        response
            .json()
            .catch(() => null)
            .then((body: unknown) => ({
                status: response.status,
                body,
                headers: Object.fromEntries(response.headers.entries())
            }))
    );

/**
 * Cypress task: forgets the staff bearers kept per account. The empty tier signs in with the
 * shared admin key alone and keeps no bearer, so there is nothing to forget.
 */
export const forgetAdminTokens = (): null => null;
