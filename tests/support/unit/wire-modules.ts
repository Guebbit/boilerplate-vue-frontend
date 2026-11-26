/**
 * Wire the enabled modules into the core runtime, exactly as `src/main.ts` does at boot.
 *
 * `infrastructure` cannot import `@/modules` — it is the bottom tier — so the response-schema rows and the
 * translation dictionaries are handed down by the composition root instead. Anything that
 * exercises those subsystems outside the app has to do the same, or it measures a build with one
 * module's worth of vocabulary and none of its contract validation.
 *
 * Skipping it does not crash: keys render as their own name and unmapped responses go unvalidated,
 * which is precisely the silent-pass this helper exists to prevent.
 *
 * The dictionaries wire synchronously, same as `main.ts`. The response-schema chunk loads lazily
 * and — same as `main.ts` — is only requested when `shouldValidateResponses()` says
 * validation actually runs, which under Vitest's default `MODE: 'test'` it does not: this stays a
 * `(): void` on purpose so none of its ~90 call sites need to become async for a load most of them
 * never trigger. A spec that stubs `VITE_VALIDATE_RESPONSES=true` and asserts on validation timing
 * needs the rows in place before its first request, so it awaits `loadResponseSchemas` itself
 * instead of this helper — the response-schema-map and http-validate-responses
 * unit specs are the two examples.
 *
 * Not usable from a spec that calls `vi.resetModules()` — the reset gives that spec a different
 * copy of the core modules than the one imported here, so those specs re-wire inline against their
 * own freshly imported instances. The http-validate-responses unit spec is the
 * example.
 */
import { loadResponseSchemas } from '@/infrastructure/http/response-schema-map';
import { shouldValidateResponses } from '@/infrastructure/http/validate';
import { registerLocaleContributors } from '@/i18n';
import { registerLocaleOverrides } from '@/infrastructure/locale-overrides.ts';
import { wireSessionCredential } from './fake-session.ts';
import { registerAuditFlags } from '@/kernel/audit-flags';
import { registerNotices } from '@/kernel/inbox-notices';
import {
    registerAuditTargets,
    registerEventTargets,
    registerRecordRoutes
} from '@/kernel/record-routes';
import {
    collectModuleLocaleOverrides,
    collectModuleLocales,
    collectModuleAuditFlags,
    collectModuleAuditTargets,
    collectModuleEventTargets,
    collectModuleNotices,
    collectModuleRecordRoutes,
    collectModuleResponseSchemas,
    collectModuleSession
} from '@/kernel/registry';
import { enabledModules } from '@/modules';

/** Wires every enabled module's dictionaries, session credential (and response schemas, when validating) into the core. */
export const wireModulesIntoCore = (): void => {
    registerLocaleContributors(collectModuleLocales(enabledModules));
    registerLocaleOverrides(collectModuleLocaleOverrides(enabledModules));
    wireSessionCredential(collectModuleSession(enabledModules));
    registerNotices(collectModuleNotices(enabledModules));
    registerRecordRoutes(collectModuleRecordRoutes(enabledModules));
    registerAuditTargets(collectModuleAuditTargets(enabledModules));
    registerAuditFlags(collectModuleAuditFlags(enabledModules));
    registerEventTargets(collectModuleEventTargets(enabledModules));
    if (shouldValidateResponses()) {
        loadResponseSchemas(collectModuleResponseSchemas(enabledModules)).catch(
            (error: unknown) => {
                /**
                 * Callers cannot await (174 specs call this at module scope). Rethrowing from the
                 * handler makes the failure an unhandled rejection, which Vitest fails the run on,
                 * instead of a suite quietly running without response validation.
                 */
                throw new Error('Test setup: the response schemas could not be loaded.', {
                    cause: error
                });
            }
        );
    }
};
