/**
 * @module
 * This module's response-schema rows — every operation the generated table
 * (`contracts/rest.generated/routes.ts`, from `openapi.yaml`'s `x-module` stamps) attributes to backend
 * `personal-tokens`. {@link ResponseSchemaRoute}'s own docblock states the two rules every row obeys.
 */
import * as schemas from '@api/schemas';
import { routesForModules } from '@/infrastructure/http/response-schema-map';
import type { ResponseSchemaRoute } from '@/infrastructure/http/response-schema-map';

/**
 * Response-envelope schemas for every personal-tokens endpoint this module calls.
 *
 * Registered through the module manifest, so enabling the domain turns its contract validation on
 * and deleting the folder turns it off.
 */
export const personalTokensResponseSchemas: ResponseSchemaRoute[] = routesForModules(schemas, [
    'personal-tokens'
]);
