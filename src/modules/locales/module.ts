/**
 * @module
 * Module manifest: declares this domain's routes, navigation entry, response-schema rows and
 * locale loaders through the `AppModule` shape the kernel registry reads.
 */
import { listLocales, getLocaleMessages } from '@api';
import { Languages } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import type { TranslationDictionaries } from '@/i18n';
import routes from './routes';

/**
 * The translation admin surface: which languages exist, and what has been edited into them.
 *
 * The CONSUMER half of the dynamic tier lives in `infrastructure/locale-overrides.ts`, which
 * every visitor's locale switch reads; this module hands it the two calls (`localeOverrides`).
 * It is also the AUTHOR half: the screens a translator edits through. Deleting it removes the
 * screens and the overrides read; every language already bundled keeps rendering, because
 * rendering never depended on it.
 *
 * Depends on nothing. It talks only to `/locales/*`.
 *
 * Translation management is a solved problem — every CMS grows one of these screens and none
 * of them differ. The modelling effort lives server-side, where the rows are.
 *
 * Context map: `docs/modules/locales.md` § "Its neighbourhood".
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'locales',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Languages',
                  docs: 'docs/modules/locales.md',
                  lines: [
                      {
                          text: 'Languages: add, edit, switch on or off, delete',
                          route: 'LocalesList'
                      },
                      {
                          text: 'Every text of the API and of this app, editable',
                          route: 'LocalesDictionary'
                      },
                      {
                          text: "Translate a record: from a note's page",
                          route: 'NotesList',
                          routeOf: 'notes'
                      },
                      { text: "Drafts are staff's until switched on", serverOnly: true }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['locales'],
    routes,
    /*
     * One menu entry, not two: the dictionary board is reached from the languages board's own
     * button. A second header item would be a sub-view promoted to a peer — and it moves every
     * other module's header by one slot.
     */
    navigation: [
        {
            name: 'LocalesList',
            label: 'navigation.label-locales',
            plural: 2,
            order: 43,
            section: 'admin',
            icon: Languages
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.localesResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    },
    // The two reads `infrastructure/locale-overrides.ts` makes at boot and on every locale switch.
    localeOverrides: {
        listLocales: (timeoutMs) => listLocales({ timeout: timeoutMs }),
        getLocaleMessages: (locale, app) =>
            getLocaleMessages(locale, { app }).then(
                // `messages` is generated as an open object; the API serves a nested dictionary.
                (response) => response.messages as TranslationDictionaries
            )
    }
} satisfies AppModule;
