/**
 * @module
 * The response-schema rows of the one operation the generated table attributes to the backend
 * module of the same name: the key check.
 * @see docs/understand/modules.md#the-module-template
 */
import * as schemas from '@api/schemas';
import { routesForModules } from '@/infrastructure/http/response-schema-map';
import type { ResponseSchemaRoute } from '@/infrastructure/http/response-schema-map';

/**
 * Response-envelope schemas for the key check, registered through the module manifest so deleting
 * the folder turns its contract validation off.
 */
export const adminKeyResponseSchemas: ResponseSchemaRoute[] = routesForModules(schemas, [
    'admin-key'
]);
