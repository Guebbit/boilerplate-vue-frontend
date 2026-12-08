/**
 * @module
 * In any module: the manifest is the one file the application loads directly. It wires the domain's
 * routes, navigation entry, response schemas and locale loaders into the registry, and declares the
 * keys its stores report loading under.
 * Here: a small domain to copy, with no backend rules of its own to guard.
 * It SHOULD stay standalone: it depends on no sibling module, and no module depends on it. It is
 * the copy-me template and the anchor of the core tests, so its shape SHOULD NOT change lightly.
 * Instead see: `cart` for a barrel, `wishlist` for a slot contribution.
 * @see docs/understand/modules.md#the-module-template
 */
import { NotebookPen } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';

/**
 * What makes `logger.debug('note', …)` type-check. Deleting this folder takes the scope with it.
 */
declare module '@/infrastructure/utils/logger.ts' {
    /**
     * The name belongs to the module being augmented, not to this one: declaration merging only
     * works against the exact interface it declares.
     */
    interface LogScopes {
        note: true;
    }
}

/**
 * The note domain: a small note with an owner and a draft, published, archived life — the
 * screens a new domain needs, kept small enough to read in one sitting. Copy this folder to start
 * a domain. It is also the anchor of the core tests, so keep it as it is.
 *
 * Depends on no sibling. The routes sit behind `meta.access` and `meta.can`, so the navigation
 * entry and every screen disappear for anyone the server's rules do not let in; the one public
 * route needs neither.
 *
 * It is `tier:core` (its `module.yaml`), so every tier carries it.
 *
 * Subdomain: none. It is the template a domain is copied from, not a subdomain.
 *
 * It sits on no context-map edge: `docs/modules/start.md` § "The whole map".
 */
export default {
    name: 'notes',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'The module to copy',
                  docs: 'docs/modules/notes.md',
                  lines: [
                      { text: 'List, search, sort', route: 'NotesList' },
                      { text: 'Write a draft, with a cover', route: 'NoteCreate' },
                      {
                          text: "Publish, archive, unarchive; translations, public page, history: on a note's page",
                          route: 'NotesList'
                      },
                      {
                          text: 'Publishing is an event webhooks send',
                          route: 'WebhookDeliveries',
                          routeOf: 'webhooks'
                      },
                      { text: 'Erased and exported with its owner', serverOnly: true }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['note'],
    routes,
    // The page of a note record, for the bell and the audit log.
    eventTargets: { note: 'NoteTarget' },
    auditTargets: { note: 'NoteTarget' },
    navigation: [
        {
            name: 'NotesList',
            label: 'navigation.label-notes',
            plural: 2,
            order: 20,
            section: 'admin',
            icon: NotebookPen
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.noteResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
