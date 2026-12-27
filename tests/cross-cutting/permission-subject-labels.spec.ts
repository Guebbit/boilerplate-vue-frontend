/**
 * @module
 * "What you may do" names each subject by `permission-subject.<Subject>`, from the module that owns
 * it, and shows the raw name when none worded it. So a subject the backend declares without a label
 * passes every other test; this one reads the generated vocabulary and the enabled modules' locales.
 */
import { describe, expect, it } from 'vitest';
import { PERMISSION_SUBJECTS } from '@api/permission-vocabulary';
import { enabledModules } from '@/modules';

/** Locale codes any enabled module ships, deduplicated. */
const localeCodes = [
    ...new Set(enabledModules.flatMap((appModule) => Object.keys(appModule.locales ?? {})))
];

describe('permission-subject labels', () => {
    it('ships both languages, so the sweep below is not vacuously true', () => {
        expect(localeCodes).toEqual(expect.arrayContaining(['en', 'it']));
    });

    it.each(localeCodes)('%s labels every subject the backend declares', (locale) =>
        Promise.all(
            enabledModules.flatMap((appModule) => {
                const load = appModule.locales?.[locale];
                return load ? [load()] : [];
            })
        ).then((dictionaries) => {
            const labelled = new Set(
                dictionaries.flatMap((dictionary) =>
                    Object.keys(dictionary['permission-subject'] ?? {})
                )
            );

            expect(PERMISSION_SUBJECTS.filter((subject) => !labelled.has(subject))).toEqual([]);
        })
    );
});
