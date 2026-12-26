/**
 * @module
 * Contract validation for `orvalMutator`: a feature flag plus a Zod parse against the schema
 * `response-schema-lookup.ts` resolves for the request, throwing loudly on a real mismatch and
 * logging (not throwing) on an unmapped route.
 */

import type { z } from 'zod';
import { logger } from '@/infrastructure/utils/logger.ts';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { translate } from '@/i18n';
import {
    isResponseSchemaTableLoading,
    resolveRequestSchema,
    resolveResponseSchema
} from './response-schema-lookup.ts';
import { syntheticProblem } from './problem.ts';
import { CONTRACT_MISMATCH_TEXT } from './contract-mismatch-text.ts';
import type { AxiosRequestConfig } from 'axios';
import type { AxiosResponseErrorData } from './types.ts';

/**
 * Whether `orvalMutator` should parse every response through its contract schema before
 * resolving. `VITE_VALIDATE_RESPONSES` ('true'/'false') decides; unset defaults to ON — in
 * production too, not just `vite dev`.
 *
 * Production is the point: the generated types promise the body on every 2xx, and the
 * stores trust that promise instead of guarding every read. This gate is what makes the promise
 * true. What differs between profiles is what a mismatch DOES — see {@link isReportOnly}.
 *
 * The `MODE !== 'test'` half is load-bearing: Vitest also sets `DEV: true`, and plenty of unit
 * tests exercise `orvalMutator` against deliberately partial fixtures.
 *
 * FE-side mirror of the BE's `toSatisfyApiSpec()` contract tests: that suite asserts the API's
 * answers against `openapi.yaml` from the inside, this asserts them against the generated schemas
 * from the outside, over a real network and in every profile a person or a spec actually drives.
 */
export const shouldValidateResponses = (): boolean => {
    const flag = import.meta.env.VITE_VALIDATE_RESPONSES;
    if (flag === 'true') return true;
    if (flag === 'false') return false;
    return import.meta.env.MODE !== 'test';
};

/**
 * Whether `orvalMutator` should parse every outgoing JSON body through its contract schema before
 * the request leaves. `VITE_VALIDATE_REQUESTS` ('true'/'false') decides; unset defaults to ON
 * outside Vitest, exactly like {@link shouldValidateResponses} — the request twin of it.
 *
 * Validates only. It never rewrites a body: turning a form's `''` into the wire's `null` is
 * `toRequestBody`'s job, one layer up. This is what makes a call site that forgot it loud.
 */
export const shouldValidateRequests = (): boolean => {
    const flag = import.meta.env.VITE_VALIDATE_REQUESTS;
    if (flag === 'true') return true;
    if (flag === 'false') return false;
    return import.meta.env.MODE !== 'test';
};

/**
 * Whether a mismatch reports (production) rather than rejects (dev, unit, every e2e profile).
 *
 * One added optional field on the backend must not turn into an outage for
 * every deployed frontend before it redeploys — production still catches drift, it just never
 * blocks a call on it. Unknown keys are stripped rather than rejected for the same reason; a
 * missing or mistyped field is still a real defect, so it is still reported, just not thrown.
 *
 * `VITE_CONTRACT_THROW=true` is the opt-in to throwing in a production build: the e2e bundle is
 * one (`PROD` is true), so without the flag it would be report-only too. Only `build:e2e` sets
 * it, so any other build fails open (report-only) by default.
 */
export const isReportOnly = (): boolean =>
    import.meta.env.PROD && import.meta.env.VITE_CONTRACT_THROW !== 'true';

/**
 * One bullet per Zod issue, for a `[contract]` diagnostic: every issue, not just the first, since
 * one bad payload usually means several fields drifted.
 *
 * @param issues - `error.issues` of a failed `safeParse`.
 * @returns `  - <path>: <message>` lines joined by newlines; `(root)` names an issue on the value itself.
 */
export const formatContractIssues = (
    issues: readonly { path: readonly PropertyKey[]; message: string }[]
): string =>
    issues.map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`).join('\n');

/**
 * Parses a response body through the schema matching its request, rejecting on a mismatch.
 *
 * An unmapped route fails open — logged, not thrown — because a gap in the map means the map is
 * stale, not that the response is wrong.
 *
 * a contract mismatch is a defect in THIS deployment, never something a visitor caused or
 * can act on. The full issue list — which fields, which rule — is a developer diagnostic, so it
 * goes to Faro; what the rejection carries for a call site to show is the same generic envelope
 * every other unreadable failure gets.
 *
 * In {@link isReportOnly} mode, unknown keys are stripped before parsing — an additive backend
 * field is not this deployment's problem — and a remaining mismatch (a field missing or the
 * wrong type) is sent to Faro but never thrown; the caller gets the response exactly as it
 * arrived, same as validation being off. Dev, unit and every e2e profile (`VITE_CONTRACT_THROW`) keep throwing: that is
 * the whole point of catching drift where it happened, before it reaches production.
 *
 * @param config - The request config that produced `data` (used to resolve the schema).
 * @param data - The already-unwrapped response body.
 * @throws {AxiosResponseErrorData} When a mapped schema rejects the body outside report-only mode.
 */
export const validateResponseAgainstContract = (
    config: AxiosRequestConfig,
    data: unknown
): void => {
    /**
     * A blob is a file, not a JSON document: the contract types the export's file as its JSON
     * content, but the bytes are handed over untouched, so there is no body to check. Keyed on
     * the request's `responseType`, not `instanceof Blob`, so the rule reads the same in every
     * runtime.
     */
    if (config.responseType === 'blob') return;

    const mappedSchema = resolveResponseSchema(config.method, config.url);
    if (!mappedSchema) {
        /**
         * The lazy schema chunk is still loading: every route reads as unmapped
         * during this window, not just the ones that genuinely have no row — stay quiet rather
         * than warn about a gap that closes itself in a moment.
         */
        if (!isResponseSchemaTableLoading()) {
            logger.warn(
                `[contract] no response schema mapped for ${(config.method ?? 'GET').toUpperCase()} ${config.url ?? '(no url)'} — skipping validation`
            );
        }
        return;
    }

    const reportOnly = isReportOnly();
    /**
     * `.strip()` only exists on an object schema — a resource or list schema is one, but a `oneOf`
     * answer (login) is not, so it is never stripped. Checked by `type`, not `instanceof`: a value
     * import of zod here would pull all of it into the entry chunk (see forms.ts), and the cast
     * narrows what the lookup's wider `ZodType` cannot say.
     */
    const schema =
        reportOnly && mappedSchema.type === 'object'
            ? (mappedSchema as z.ZodObject).strip()
            : mappedSchema;

    const result = schema.safeParse(data);
    if (result.success) return;

    const issues = formatContractIssues(result.error.issues);
    const diagnostic = `[contract] response for ${(config.method ?? 'GET').toUpperCase()} ${config.url ?? '(no url)'} ${CONTRACT_MISMATCH_TEXT} OpenAPI schema:\n${issues}`;
    useObservabilityStore().captureException(new Error(diagnostic));

    if (reportOnly) return;

    /**
     * Faro is a no-op in e2e and stores swallow the rejection: the console is the one place the
     * field list survives. The Cypress `[contract]` hook fails the running test on this line.
     */
    logger.error(diagnostic);

    const message = translate('api-errors.unknown');

    // eslint-disable-next-line @typescript-eslint/only-throw-error -- the envelope IS this client's rejection contract; every catch downstream destructures it, same as `onResponseReject`
    throw syntheticProblem(
        0,
        'Contract Mismatch',
        'CONTRACT_MISMATCH',
        message
    ) satisfies AxiosResponseErrorData;
};

/**
 * Whether a request body is a plain JSON payload — the only shape the generated `*Body` schemas
 * describe. A multipart call hands axios a `FormData`, which the JSON schema of the same
 * operation must not be asked to parse.
 *
 * @param data - `config.data` as the mutator received it.
 */
const isJsonPayload = (data: unknown): boolean =>
    typeof data === 'object' &&
    data !== null &&
    !(data instanceof FormData) &&
    !(data instanceof Blob);

/**
 * Parses an outgoing JSON body through the request schema its route maps to.
 *
 * Fails open on an unmapped route or a bodyless call, like the response side. What a mismatch
 * DOES depends on {@link isReportOnly}:
 *
 * | Profile | Behaviour |
 * | --- | --- |
 * | dev, unit, e2e (`VITE_CONTRACT_THROW`) | throws, naming the operation, the field and the rule — it is our bug |
 * | production | reports to Faro and sends anyway — the backend answers 422 with a real message |
 *
 * @param config - The request config about to be sent.
 * @throws {Error} When a mapped schema rejects the body outside report-only mode.
 */
export const validateRequestAgainstContract = (config: AxiosRequestConfig): void => {
    if (!isJsonPayload(config.data)) return;
    const schema = resolveRequestSchema(config.method, config.url);
    if (!schema) return;

    const result = schema.safeParse(config.data);
    if (result.success) return;

    const issues = formatContractIssues(result.error.issues);
    const diagnostic = `[contract] request body for ${(config.method ?? 'GET').toUpperCase()} ${config.url ?? '(no url)'} ${CONTRACT_MISMATCH_TEXT} OpenAPI schema:\n${issues}`;
    useObservabilityStore().captureException(new Error(diagnostic));

    if (isReportOnly()) return;
    logger.error(diagnostic);
    throw new Error(diagnostic);
};
