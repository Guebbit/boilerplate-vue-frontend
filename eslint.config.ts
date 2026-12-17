import eslint from '@eslint/js';
import globals from 'globals';
import pluginUnicorn from 'eslint-plugin-unicorn';
import pluginRegexp from 'eslint-plugin-regexp';
import { globalIgnores } from 'eslint/config';
import {
    configureVueProject,
    defineConfigWithVueTs,
    vueTsConfigs
} from '@vue/eslint-config-typescript';
import pluginVue from 'eslint-plugin-vue';
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility';
import pluginVitest from '@vitest/eslint-plugin';
import pluginStylistic from '@stylistic/eslint-plugin';
import pluginCypress from 'eslint-plugin-cypress';
import pluginJsdoc from 'eslint-plugin-jsdoc';
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import boundaries from 'eslint-plugin-boundaries';
import tseslint from 'typescript-eslint';
import { ALL_SPEC_GLOBS } from './scripts/e2e/cypress-spec-globs';
import {
    assertAcyclicModuleEdges,
    moduleDependsOn,
    moduleFolderNames,
    moduleTiers
} from './scripts/module-manifest';
import localRules from './scripts/eslint/index';
import { DESIGN_POLICY } from './scripts/design-policy';
import { designLintConfig } from './scripts/eslint/design-config';
import {
    bannedGluedTranslations,
    bannedLayoutReads,
    uiGuidelinesConfig
} from './scripts/eslint/ui-guidelines-config';

/**
 * The bodies that own most of a file, where "top-level" means their outermost level, not the
 * file's: a composable (`const useX = () => {…}` or `function useX() {…}`) and a setup-style
 * store (`defineStore('id', () => {…})`). Their members are the module's declarations in all but
 * name, and `docs/build/code-comments.md#code-layout` asks the same blank line of them.
 */
const OWNING_BODY =
    'VariableDeclarator[id.name=/^use[A-Z]/] > ArrowFunctionExpression > BlockStatement, FunctionDeclaration[id.name=/^use[A-Z]/] > BlockStatement, CallExpression[callee.name="defineStore"] > ArrowFunctionExpression > BlockStatement';

/** A statement directly in the file or directly in an {@link OWNING_BODY}. */
const LAYOUT_LEVEL = `:matches(Program, ${OWNING_BODY})`;

/**
 * What the blank-line rule counts as a declaration at that level: `const`, function, class, type,
 * interface and enum, exported or not. Imports, bare `export { a }` and `export * from` are not
 * declarations of ours.
 *
 * Scoped by selector, not by statement kind: `padding-line-between-statements` otherwise applies
 * inside every block, and a function body's own consecutive `const`s are the author's call.
 */
const LAYOUT_DECLARATION = `${LAYOUT_LEVEL} > :matches(VariableDeclaration, FunctionDeclaration, ClassDeclaration, TSInterfaceDeclaration, TSTypeAliasDeclaration, TSEnumDeclaration, TSModuleDeclaration, ExportNamedDeclaration[declaration], ExportDefaultDeclaration)`;

/** Any statement at that level: the other side of a {@link LAYOUT_DECLARATION} pair. */
const LAYOUT_STATEMENT = `${LAYOUT_LEVEL} > *`;

/**
 * A function overload signature, bare or exported: it and its implementation are one declaration
 * written in several lines, so no blank line is asked between them.
 */
const LAYOUT_OVERLOAD =
    'Program > :matches(TSDeclareFunction, ExportNamedDeclaration:has(> TSDeclareFunction))';

/**
 * The project-local rules as one plugin object. Flat config refuses two different objects under
 * the same plugin key, so every block that uses `local/*` shares this one.
 */
const localPlugin = { rules: localRules };

/**
 * Every module `module.yaml` tags `tier:shop` — the removable pet-supply domain. Computed once
 * rather than per module below, since the list is the same for every `core` caller.
 */
const shopModuleNames = Object.entries(moduleTiers)
    .filter(([, tier]) => tier === 'shop')
    .map(([name]) => name);

// A cycle must fail every `npm run lint`. `moduleDependencyPolicies` below only ever checks a
// module against its OWN `dependsOn`, so this is the one place the graph is walked as a whole.
assertAcyclicModuleEdges(moduleDependsOn);

/**
 * Module boundaries, as `eslint-plugin-boundaries` policies — one array per module folder, read
 * from `src/modules` so adding a domain never edits this file.
 *
 * Two things per module: it may reach a `dependsOn` sibling's `index.ts` and nothing else of it
 * (reaching `@/modules/<name>/store` directly is what makes a module stop being deletable), and if
 * it is `core` (`tier:core` in `module.yaml`) it may not reach a `shop` module even one `dependsOn`
 * would otherwise allow — `shop` is the removable demo domain, so `core` cannot depend on it.
 *
 * `dependsOn` values are BACKEND module names (see `scripts/module-manifest.ts`): a value with no
 * matching FE folder — `addresses`, `audit-logs`, `invoicing` — never resolves to an import
 * `boundaries/dependencies` could see, so it is filtered out here rather than left to name an
 * element pattern nothing under `src/modules` will ever match.
 */
const moduleDependencyPolicies = moduleFolderNames.flatMap((name) => {
    const reaches = (moduleDependsOn[name] ?? []).filter((reach) =>
        moduleFolderNames.includes(reach)
    );
    const isCore = moduleTiers[name] === 'core';
    return [
        ...(reaches.length > 0
            ? [
                  {
                      from: { element: { type: 'module', captured: { module: name } } },
                      allow: {
                          to: {
                              element: {
                                  type: 'module',
                                  fileInternalPath: 'index.ts',
                                  captured: { module: reaches }
                              }
                          }
                      }
                  },
                  // A module's own spec may also reach a listed sibling's `tests/**` (its seeding
                  // doubles, as the backend's `@modules/<x>/tests/factories` does) — production
                  // code never can, since only a `spec` file carries this category.
                  {
                      from: {
                          element: { type: 'module', captured: { module: name } },
                          file: { categories: ['spec'] }
                      },
                      allow: {
                          to: {
                              element: {
                                  type: 'module',
                                  fileInternalPath: 'tests/**',
                                  captured: { module: reaches }
                              }
                          }
                      }
                  }
              ]
            : []),
        ...(isCore && shopModuleNames.length > 0
            ? [
                  {
                      from: { element: { type: 'module', captured: { module: name } } },
                      disallow: {
                          to: { element: { type: 'module', captured: { module: shopModuleNames } } }
                      },
                      message: `${name} is core (tier:core in its module.yaml): it may not import a shop module. Core ships with every deployment and must not depend on the removable shop domain.`
                  }
              ]
            : [])
    ];
});

/**
 * Where every tier lives, for `boundaries/elements`. `capture` reads the module name out of the
 * path so one `module`/`domain` descriptor covers every domain, present or future, the way the old
 * `moduleFolderNames.map` did.
 *
 * ORDER IS SIGNIFICANT: the first descriptor to match a path wins, so `domain` — a module's own
 * subfolder — must come before the `module` pattern that would otherwise claim it too.
 * `partialMatch: false` anchors each pattern at the repo root rather than matching any suffix, so
 * `src/ui` cannot also claim `src/infrastructure/ui-adjacent-thing`.
 */
const boundariesElements = [
    { type: 'domain', pattern: 'src/modules/*/domain', capture: ['module'], partialMatch: false },
    { type: 'module', pattern: 'src/modules/*', capture: ['module'], partialMatch: false },
    { type: 'kernel', pattern: 'src/kernel', partialMatch: false },
    { type: 'ui', pattern: 'src/ui', partialMatch: false },
    { type: 'infrastructure', pattern: 'src/infrastructure', partialMatch: false },
    { type: 'i18n', pattern: 'src/i18n', partialMatch: false },
    { type: 'app', pattern: 'src/app', partialMatch: false },
    { type: 'types', pattern: 'src/types', partialMatch: false }
];

/**
 * The handful of files that are a tier of their own, or a narrower slice of one — an element
 * descriptor matches a FOLDER, so these need `boundaries/files` instead. Named one by one, never a
 * wildcard: the whole point of `boundaries/no-unknown-files` is that a new file has to be
 * classified before it can import anything, and a wildcard here would wave the next one through.
 *
 * `session.ts` and `observability/**` are also `infrastructure` by folder — both classifications
 * apply at once, which is what lets `ui`'s policy below allow `infrastructure` in general and then
 * disallow these two specifically, in that order.
 */
const boundariesFiles = [
    { pattern: 'src/main.ts', category: 'composition-root' },
    { pattern: 'src/App.vue', category: 'composition-root' },
    { pattern: 'src/modules.ts', category: 'registry' },
    { pattern: 'src/modules.generated.ts', category: 'registry' },
    { pattern: 'src/globals.d.ts', category: 'ambient' },
    { pattern: 'src/vite-env.d.ts', category: 'ambient' },
    { pattern: 'src/modules/*/tests/**/*.ts', category: 'spec' },
    { pattern: 'src/infrastructure/session.ts', category: 'infra-app-state' },
    { pattern: 'src/infrastructure/observability/**/*.ts', category: 'infra-app-state' }
];

/**
 * The tier ladder and the module system's own rules, as `boundaries/dependencies` policies.
 *
 * `default: 'disallow'` in the rule config below means every edge starts refused; each entry here
 * OPENS one. Read top to bottom — the LAST matching policy wins, so a later, narrower entry (the
 * barrel-only door, `ui`'s carve-out of `session.ts`/`observability`) overrides a broader one
 * stated earlier for the same edge.
 *
 * The ladder, bottom to top: `i18n → infrastructure → ui → kernel → modules(+domain) → app`. A
 * tier may import the ones below it and never the ones above — see `docs/understand/layers.md`. `app`
 * is the one exception worth naming: nothing may reach it, including a module, which is exactly
 * the gap the ladder closes — `src/kernel/route-link.ts` exists because of it (see its own
 * docblock). `types` is erased at compile time, so every tier may reach it; a resolved import
 * outside `src/` (`@api`, `contracts/`, `tests/support/`) matches no element or file here and is
 * invisible to this rule the same way it is to the old `no-restricted-imports` patterns — narrower
 * than that is a separate concern from the tier ladder.
 */
const layerDependencyPolicies = [
    // npm. The graph being described is this repository's; a package belongs to no tier of it.
    { allow: { to: { module: { origin: 'external' } } } },

    // `types` is erased at compile time: every tier may read it, including `domain`.
    { allow: { to: { element: { type: 'types' } } } },

    // i18n knows nothing about this app — not even infrastructure — so it may only reach itself.
    {
        from: { element: { type: 'i18n' } },
        allow: { to: { element: { type: 'i18n' } } }
    },

    // infrastructure calls INTO i18n to translate (errors.ts, formatters.ts, uploads.ts, http) —
    // never the other way — plus its own files.
    {
        from: { element: { type: 'infrastructure' } },
        allow: { to: { element: { type: ['infrastructure', 'i18n'] } } }
    },

    // ui may use infrastructure (and i18n through it) in general, but not the app-stateful parts:
    // a design-system component that reads who is signed in cannot be reused. Stated after the
    // general allow above so it overrides it for exactly these two files.
    {
        from: { element: { type: 'ui' } },
        allow: { to: { element: { type: ['ui', 'infrastructure', 'i18n'] } } }
    },
    {
        from: { element: { type: 'ui' } },
        disallow: { to: { file: { categories: ['infra-app-state'] } } },
        message:
            'ui may use infrastructure, but not the app-stateful parts of it. Session and observability are read by the caller and passed in — a design-system component that reads who is signed in cannot be reused.'
    },

    // kernel may use infrastructure and i18n, plus its own files. NOT ui, despite ui sitting
    // "below" it on the ladder: the kernel assembles modules, it does not render — see the
    // disallow below, stated after this allow so it overrides it for `ui` specifically.
    {
        from: { element: { type: 'kernel' } },
        allow: { to: { element: { type: ['kernel', 'infrastructure', 'i18n'] } } }
    },
    {
        from: { element: { type: 'kernel' } },
        disallow: { to: { element: { type: ['ui', 'module', 'domain', 'app'] } } },
        message:
            'the kernel is the module system: it assembles modules, it does not render, and it never knows which domains exist. A component belongs in @/ui (survives a copy-paste into another product), src/app (knows this app) or src/modules/<name> (knows one domain); a module or the registry belongs in src/app or src/modules.ts, never here.'
    },

    // A module reaches its own files (any tier, including its own `domain/`) and kernel/ui/infra/
    // i18n freely; the one door into a SIBLING is the barrel policy generated above.
    {
        from: { element: { type: 'module' } },
        allow: {
            to: [
                { element: { captured: { module: '{{ from.element.captured.module }}' } } },
                { element: { type: ['kernel', 'ui', 'infrastructure', 'i18n'] } }
            ]
        }
    },
    // A module never imports its own barrel — the export is one relative import away from the
    // real file, and importing it back risks a load-order cycle under `export *`. Stated after
    // the self-reach allow above so it overrides that allow for this one path; a SIBLING's
    // `index.ts` stays reachable, since this only matches the module's OWN captured name.
    {
        from: { element: { type: 'module' } },
        disallow: {
            to: {
                element: {
                    type: 'module',
                    fileInternalPath: 'index.ts',
                    captured: { module: '{{ from.element.captured.module }}' }
                }
            }
        },
        message:
            'A module does not import its own barrel — the export is one relative import away from the real file.'
    },
    // Inside a module, its own files are reached by RELATIVE path; `@/modules/<name>` is the door
    // for a SIBLING only (Feature-Sliced Design, Nx). Matches on the import string, so it also
    // catches the alias spelling of a file the allow above already lets through.
    {
        from: { element: { type: 'module' } },
        disallow: {
            dependency: { source: '@/modules/{{ from.element.captured.module }}{,/**}' }
        },
        message:
            'Inside a module, import its own files by relative path; `@/modules/<name>` is for reaching a sibling.'
    },

    // The domain layer: plain TypeScript over plain data, reaching only its own folder (`types`
    // above already covers the one thing outside it this codebase lets it take).
    {
        from: { element: { type: 'domain' } },
        allow: {
            to: {
                element: {
                    type: 'domain',
                    captured: { module: '{{ from.element.captured.module }}' }
                }
            }
        }
    },
    {
        from: { element: { type: 'domain' } },
        disallow: {
            to: {
                element: { type: ['infrastructure', 'kernel', 'app', 'ui', 'i18n', 'module'] }
            }
        },
        message:
            'The domain layer imports nothing but plain TypeScript — no tier, no sibling module, and none of the outer files of its own module. If a rule needs i18n it is returning a message where it should return a verdict; if it needs the store it is doing the job of the store.'
    },

    // app assembles the application: every domain's barrel (never an internal), plus kernel, ui,
    // infrastructure, i18n and its own files.
    {
        from: { element: { type: 'app' } },
        allow: {
            to: [
                { element: { type: 'app' } },
                { element: { type: 'module', fileInternalPath: 'index.ts' } },
                { element: { type: ['kernel', 'ui', 'infrastructure', 'i18n'] } },
                { file: { categories: ['registry'] } }
            ]
        }
    },
    // …and never the other way. This is the specific gap the ladder closes: nothing below `app`
    // may reach it, a module included — see `src/kernel/route-link.ts` for where that logic moved.
    {
        from: {
            element: { type: ['module', 'domain', 'kernel', 'ui', 'infrastructure', 'i18n'] }
        },
        disallow: { to: { element: { type: 'app' } } },
        message:
            'Nothing below src/app may reach it — app assembles the application and is the one tier allowed to know every domain. A helper a module needs that only cares about the module SYSTEM (not this app specifically) belongs in src/kernel; see src/kernel/route-link.ts.'
    },

    // The composition root (`main.ts`, `App.vue`) and the registry (`src/modules.ts`) are trusted
    // to assemble everything; each also reaches the other's file category directly, since neither
    // has an element type of its own to match against `type: '*'`.
    {
        from: { file: { categories: ['composition-root'] } },
        allow: {
            to: [
                { element: { type: '*' } },
                { file: { categories: ['composition-root', 'registry'] } }
            ]
        }
    },
    {
        from: { file: { categories: ['registry'] } },
        allow: {
            to: [
                { element: { type: 'kernel' } },
                { element: { type: 'module', fileInternalPath: 'module.ts' } },
                // `modules.ts` re-exports the generated list.
                { file: { categories: ['registry'] } }
            ]
        }
    },

    // A module's own spec reaches `@/modules` (the registry) the way `app` does, to mount the
    // real app in a component test — everything else it needs (its own module, kernel, ui,
    // infra, i18n) is already open via the `module` element it also carries.
    {
        from: { file: { categories: ['spec'] } },
        allow: { to: { file: { categories: ['registry'] } } }
    }
];

/**
 * `x as unknown as T` — the double cast that erases the type system's objection instead of
 * answering it — is banned everywhere, tests included; the paired backend carries the identical
 * ban. `no-restricted-syntax` does not merge across configs (the nearest match REPLACES the
 * list), so every block that configures that rule spreads this in.
 */
const bannedDoubleCasts = [
    {
        selector: 'TSAsExpression > TSAsExpression[typeAnnotation.type="TSUnknownKeyword"]',
        message:
            '`as unknown as T` erases the type error instead of answering it. Type the source honestly — or, for a hand-built test stub, use the one sanctioned seam: `asStub<T>()` from tests/support/stub.ts.'
    },
    {
        selector: 'TSAsExpression > TSAsExpression[typeAnnotation.type="TSAnyKeyword"]',
        message:
            '`as any as T` erases the type error instead of answering it. Type the source honestly — or, for a hand-built test stub, use `asStub<T>()` from tests/support/stub.ts.'
    }
];

/**
 * `try`/`catch` in production code: for the rare spot where a throwing API has no safe wrapper.
 * Shared by every `src/**` block that sets `no-restricted-syntax`, which does not merge.
 */
const bannedTryCatch = {
    selector: 'TryStatement',
    message:
        'try/catch in production code is for the rare spot where a throwing API has no safe wrapper and the failure has a local answer. Prefer returning a verdict or letting the rejection reach the caller\u2019s handler; if this spot truly needs one, disable this rule on the line with a description of what is being contained.'
};

/*
 * Two unicorn rules turned off rather than exempted eleven times, plus the rest of the
 * plugin's tuning in one place.
 *
 * `no-null`/`no-useless-undefined` were being disabled inline wherever they fired, which
 * is the signal that the rule disagrees with the stack rather than with the code:
 *
 *   no-null              — the DOM and the API both use `null` with meaning. A
 *                          `ref<T | null>(null)` is Vue's own idiom, and a JSON body
 *                          carrying `null` is not carrying `undefined`.
 *   no-useless-undefined — an explicit `undefined` is this codebase's stated way of
 *                          saying "looked, found nothing".
 *
 * A rule that needs eight exemptions is not catching bugs, it is collecting signatures.
 */
const unicornTuningRules = {
    'unicorn/no-null': 'off',
    'unicorn/no-useless-undefined': 'off',
    'no-nested-ternary': 'off',
    'unicorn/no-nested-ternary': 'off',
    'unicorn/prefer-top-level-await': 'off',

    // `unicorn/recommended` rules turned off, with the reason for each group. A rule not listed
    // here either passes as it is or was fixed where it fired.
    //   Contradicts a house rule: prefer-await (CLAUDE.md prefers `.then` chains for one or two
    //     awaits), single-line-block-comment-style (docblocks are the house comment shape),
    //     prefer-then-catch (`.then(ok, fail)` and `.then(ok).catch(fail)` differ: a rewrite).
    //   Deliberate here: prefer-https (tests use `http://` on purpose), no-error-property-assignment
    //     (tests build error stubs by setting `name`), no-exports-in-scripts (`scripts/` files
    //     export for their own unit tests), prefer-string-repeat (reads worse on `'    '`),
    //     prefer-combined-guards (loses the one-line-per-reason early exits).
    //   Opinion, no bug behind it, each a judgement call at hundreds of sites: every rule below
    //     that is not named above.
    'unicorn/prefer-await': 'off',
    'unicorn/single-line-block-comment-style': 'off',
    'unicorn/prefer-then-catch': 'off',
    'unicorn/prefer-https': 'off',
    'unicorn/no-error-property-assignment': 'off',
    'unicorn/no-exports-in-scripts': 'off',
    'unicorn/prefer-string-repeat': 'off',
    'unicorn/prefer-combined-guards': 'off',
    'unicorn/no-top-level-side-effects': 'off',
    'unicorn/no-top-level-assignment-in-function': 'off',
    'unicorn/consistent-boolean-name': 'off',
    'unicorn/consistent-conditional-object-spread': 'off',
    'unicorn/prefer-ternary': 'off',
    'unicorn/max-nested-calls': 'off',
    'unicorn/no-unreadable-for-of-expression': 'off',
    'unicorn/require-array-sort-compare': 'off',
    'unicorn/prefer-iterator-to-array': 'off',
    'unicorn/no-computed-property-existence-check': 'off',
    'unicorn/prefer-simple-condition-first': 'off',
    'unicorn/no-non-function-verb-prefix': 'off',
    'unicorn/prefer-promise-try': 'off',
    'unicorn/prefer-promise-with-resolvers': 'off',
    'unicorn/prefer-logical-operator-over-ternary': 'off',
    'unicorn/prefer-minimal-ternary': 'off',
    'unicorn/prefer-else-if': 'off',
    'unicorn/prefer-includes-over-repeated-comparisons': 'off',
    'unicorn/prefer-number-is-safe-integer': 'off',
    'unicorn/no-return-array-push': 'off',
    'unicorn/no-this-outside-of-class': 'off',
    'unicorn/no-duplicate-loops': 'off',
    'unicorn/no-break-in-nested-loop': 'off',
    'unicorn/no-unsafe-promise-all-settled-values': 'off',
    'unicorn/no-declarations-before-early-exit': 'off',
    'unicorn/prefer-number-coercion': 'off',
    'unicorn/no-incorrect-template-string-interpolation': 'off',
    'unicorn/no-global-object-property-assignment': 'off',
    'unicorn/consistent-class-member-order': 'off',
    'unicorn/prefer-queue-microtask': 'off',
    'unicorn/prefer-smaller-scope': 'off',
    'unicorn/prefer-unicode-code-point-escapes': 'off',
    'unicorn/prefer-iterator-helpers': 'off',
    'unicorn/prefer-set-methods': 'off',

    // Arrived with unicorn 77-80. Every one with no hit in this repo is ON; the rest are off, one
    // reason each (hit counts from the run that set this list).
    // 7,960 hits: it would strip the leading asterisk from every docblock line, the house shape.
    'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
    // 22 hits: the `flatMap((x) => cond ? [v] : [])` filter-and-map idiom: one pass, and the types narrow.
    'unicorn/no-unnecessary-array-flat-map': 'off',
    // 12 hits: `param ?? fallback` is not a default parameter; a default fires on `undefined` only, so the rewrite is not null-safe.
    'unicorn/prefer-default-parameters': 'off',
    // 21 hits: positional arguments that mirror a library's own signature.
    'unicorn/prefer-options-parameter': 'off',

    // Off here only (the backend has no hits):
    //   no-optional-chaining-on-undeclared-variable — flags `process.env.X?.trim()` and
    //     `process.getuid?.()` in Node scripts: `process` is declared, so it is a false positive.
    //   prefer-iterator-to-array-at-end — Cypress hands back jQuery sets, whose `.toArray()` is an
    //     Array, not an iterator; there is no iterator chain to reorder.
    //   prefer-scoped-selector — `document.body.querySelector(...)` in tests already starts at a
    //     fixed root; a `:scope` prefix there adds noise and no isolation.
    'unicorn/no-optional-chaining-on-undeclared-variable': 'off',
    'unicorn/prefer-iterator-to-array-at-end': 'off',
    'unicorn/prefer-scoped-selector': 'off',
    //   require-css-escape — its autofix wraps every interpolated selector in `CSS.escape`, which
    //     jsdom does not implement, so every unit test touching one would throw; the values are constants and `data-test`
    //     names, never user input.
    'unicorn/require-css-escape': 'off',

    // https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/consistent-destructuring.md
    'unicorn/consistent-destructuring': 'error',

    // https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/filename-case.md
    // Every file is kebab-case — one convention across both paired repos, `tests/**`
    // included. Vue components are the one exception, and they are PascalCase rather than
    // unchecked (see below).
    //
    // `.spec.ts` / `.cy.ts` / `.visual.cy.ts` need no exemption: `multipleFileExtensions`
    // defaults on, so only the part before the FIRST dot is checked — `<name>`
    // in `<name>.spec.ts`. A spec is therefore named after the file it covers,
    // spelled identically, which is what makes the pair greppable.
    'unicorn/filename-case': [
        'error',
        {
            case: 'kebabCase'
        }
    ],

    // https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/catch-error-name.md
    'unicorn/catch-error-name': [
        'error',
        {
            name: 'error'
        }
    ],

    // https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/name-replacements.md
    'unicorn/name-replacements': [
        'error',
        {
            replacements: {
                i: false,
                e: false,
                len: false,
                prop: false,
                props: false,
                prev: false,
                opts: {
                    options: true
                },
                ref: {
                    reference: false
                },
                // 76 added `repository -> repo` and `configuration -> config`. Both are spelled
                // out on purpose, as in the backend: `repository` is a DDD term and `config` is
                // ambiguous here.
                repository: false,
                configuration: false,
                // 80 added the reverse, `repo -> repository`; `repo` stays, as in the backend.
                repo: false
            }
        }
    ]
};

/**
 * Vue SFC conventions: the house rules for how a `.vue` file is laid out, independent of
 * what it may import (see the tier/module/domain boundary rules below) or what copy it
 * may render (see `bareStringsInTemplateRule`).
 *
 * `block-order` fixes one order across every SFC: script, then template, then style. The
 * rule's own default is `[['script', 'template'], 'style']` — script and template
 * interchangeable — which is how this codebase ended up with both spellings and with two
 * sibling list views that could not be read side by side. Naming the order explicitly is
 * the point; which order it is matters far less than that there is one. Components
 * declaring both a plain `<script>` (for `name`) and a `<script setup>` keep them adjacent
 * in that order, since both count as `script` here.
 */
const vueSfcConventionRules = {
    'vue/script-indent': 'off',
    'vue/multi-word-component-names': 'off',
    'vue/require-default-prop': 'off',
    // `docs/understand/web-attack-defences.md`'s XSS row rests on "no v-html in src/" — this is what
    // makes that true rather than a claim nothing enforces. A future use gets a line disable next
    // to whatever sanitiser justifies it.
    'vue/no-v-html': 'error',
    'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
    // A `ref().value` or a prop read once in the root of `setup` is a snapshot: the later change never
    // reaches the code that copied it. These two catch the copy where the audits cannot see it.
    'vue/no-ref-object-reactivity-loss': 'error',
    'vue/no-setup-props-reactivity-loss': 'error'
};

/**
 * Every user-facing string goes through vue-i18n. This catches the two shapes that
 * slip past review most easily — a bare text node (`<h3>SSE observability</h3>`) and
 * a static attribute a screen reader or a tab title reads (`alt="logo"`,
 * `title="Realtime playground"`) — since neither looks like "untranslated copy" at a
 * glance the way a missing `t()` call does.
 *
 * The `attributes` list is the accessibility/UX surface only. Attributes that are
 * NOT here (`class`, `id`, `type`, `name`, `variant`…) are markup, not copy.
 *
 * This governs templates. Technician-facing strings — console output, thrown
 * `Error` messages, analytics event names — are deliberately English.
 */
const bareStringsInTemplateRule = {
    'vue/no-bare-strings-in-template': [
        'error',
        {
            // Punctuation, symbols and SI unit abbreviations: identical in every
            // language, so putting them through a dictionary buys nothing and invites
            // a translator to "fix" them.
            allowlist: [
                '(',
                ')',
                ',',
                '.',
                '&',
                '+',
                '-',
                '=',
                '*',
                '/',
                '#',
                '%',
                '!',
                '?',
                ':',
                '[',
                ']',
                '{',
                '}',
                '<',
                '>',
                '·',
                '•',
                '–',
                '—',
                '|',
                '@',
                '©',
                '×',
                'MB',
                'GB',
                'KB',
                'ms'
            ],
            attributes: {
                '/.+/': [
                    'alt',
                    'aria-label',
                    'aria-placeholder',
                    'aria-roledescription',
                    'aria-valuetext',
                    'label',
                    'placeholder',
                    'title'
                ]
            },
            directives: ['v-text']
        }
    ]
};

/**
 * `@typescript-eslint` accommodations that relax `strictTypeChecked`/`stylisticTypeChecked`
 * for shapes this codebase relies on: numbers stringify one way; `=> emit(...)` is the
 * idiom, not a confusion; `_`-prefixed means "unused on purpose"; `value || fallback` on a
 * STRING is the spelling of "empty means unset"; and destructuring is required for objects
 * but not arrays, matching the paired backend.
 */
const typeScriptStrictnessReliefRules = {
    '@typescript-eslint/no-non-null-assertion': 'off',
    '@typescript-eslint/use-unknown-in-catch-callback-variable': 'off',

    '@typescript-eslint/restrict-plus-operands': [
        'error',
        {
            allowNumberAndString: true
        }
    ],

    '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
    '@typescript-eslint/no-unused-vars': [
        'error',
        {
            argsIgnorePattern: '^_',
            varsIgnorePattern: '^_',
            caughtErrorsIgnorePattern: '^_'
        }
    ],
    '@typescript-eslint/prefer-nullish-coalescing': [
        'error',
        { ignorePrimitives: { string: true } }
    ],
    'prefer-destructuring': 'off',
    '@typescript-eslint/prefer-destructuring': [
        'error',
        {
            VariableDeclarator: { array: false, object: true },
            AssignmentExpression: { array: false, object: false }
        }
    ]
};

/**
 * `@typescript-eslint/naming-convention`, the 78-line ladder covering every syntax kind
 * this codebase names: default identifiers, quoted wire keys, variables, classes/types,
 * functions, interfaces, type aliases, enums, type parameters and class/enum members.
 */
const namingConventionRule = {
    '@typescript-eslint/naming-convention': [
        'error',
        /*
         * `allowSingleOrDouble`, not `allow`. A single leading underscore was permitted
         * and a double one was not — but `__esModule` and friends are fixed spellings
         * owned by other ecosystems, not names this codebase gets to choose.
         */
        {
            selector: 'default',
            format: ['camelCase', 'PascalCase'],
            leadingUnderscore: 'allowSingleOrDouble',
            trailingUnderscore: 'allow'
        },
        /*
         * Quoted keys are spelled by whoever owns the wire: `'Content-Type'`,
         * `'x-request-id'`, `'data-test'`. Requiring camelCase there asks the codebase to
         * rename an HTTP header, which is why this rule was being disabled inline at
         * every one of those call sites instead.
         */
        {
            selector: ['objectLiteralProperty', 'typeProperty'],
            modifiers: ['requiresQuotes'],
            format: null
        },
        {
            selector: 'variable',
            format: ['camelCase', 'UPPER_CASE', 'PascalCase'],
            leadingUnderscore: 'allowSingleOrDouble',
            trailingUnderscore: 'allow'
        },
        {
            selector: ['class', 'typeLike', 'enum'],
            format: ['PascalCase']
        },
        {
            selector: ['function'],
            format: ['camelCase'],
            leadingUnderscore: 'allow'
        },
        {
            selector: 'interface',
            format: ['PascalCase'],
            custom: {
                regex: '^I[A-Z]',
                match: false
            }
        },
        {
            selector: 'typeAlias',
            format: ['PascalCase'],
            custom: {
                regex: '^[TI][A-Z]',
                match: false
            }
        },
        {
            selector: 'enum',
            format: ['PascalCase'],
            custom: {
                regex: '^E[A-Z]',
                match: false
            }
        },
        {
            selector: 'typeParameter',
            format: ['PascalCase'],
            custom: {
                regex: '^T[A-Z]?',
                match: true
            }
        },
        {
            selector: ['memberLike', 'enumMember'],
            format: ['camelCase', 'PascalCase', 'UPPER_CASE', 'snake_case'],
            leadingUnderscore: 'allowSingleOrDouble',
            trailingUnderscore: 'allow'
        }
    ]
};

/**
 * The preset's own default (`allowComponentTypeUnsafety: true`) turns off
 * `no-unsafe-argument`/`-assignment`/`-return`/`-call`/`-member-access` for every `.ts` AND `.vue`
 * file, to paper over Vue component operations TypeScript-ESLint cannot fully type. This repo
 * bans `any` outright (`@typescript-eslint/no-explicit-any`, from `strictTypeChecked`), so those five rules stay on; the rare genuine case (Vue's own
 * generated/framework types producing an `any` the code cannot avoid) gets a line `eslint-disable`
 * with a description instead of a blanket carve-out. Must run before `defineConfigWithVueTs`
 * below — it configures shared, module-level state the preset reads when building its configs.
 */
configureVueProject({ allowComponentTypeUnsafety: false });

/**
 * The flat config. `defineConfigWithVueTs` (from `@vue/eslint-config-typescript`) composes the Vue
 * and typescript-eslint presets with the entries below, in order; later entries win.
 * https://github.com/vuejs/eslint-config-typescript
 */
export default defineConfigWithVueTs(
    {
        files: ['**/*.{ts,mts,tsx,vue}']
    },

    /**
     * Excluded files
     */
    globalIgnores([
        'dist',
        // The e2e bundle `npm run test:e2e` builds and serves; generated output, same as `dist`.
        'dist-e2e',
        // The audit build `npm run test:lighthouse` serves; generated output, same as `dist`.
        'dist-lighthouse',
        // The built docs site and its cache; authored docs are markdown, and the VitePress
        // config is linted through the tool-config block below.
        'docs/.vitepress/dist/**',
        'docs/.vitepress/cache/**',
        // Both the generated REST client and, alongside it, `asyncapi.generated.ts` — generated
        // by `npm run gen:asyncapi`, shared byte-for-byte with the API repo, which ignores its
        // own copy for the same reason. Linting generated output means editing a generator to
        // satisfy a rule, or carrying a suppression header that only one of the two repos can act on.
        'contracts',
        'node_modules',
        /*
         * Stryker copies the whole project here per run. Without this, `npm run lint` fails with
         * one parser error per generated file the moment a mutation run is in flight — or forever,
         * if a crashed run left the directory behind — because the copies sit outside the
         * `tsconfig` project `parserOptions.project` resolves against. The API repo ignores the
         * same path for the same reason; see the note in `stryker.config.json`.
         */
        '.stryker-tmp/**',
        /*
         * A working directory that belongs to tooling rather than to this codebase — `.claude/`
         * holds git WORKTREES, whole copies of this project sitting outside the `tsconfig`
         * project `parserOptions.project` resolves against. Same failure as `.stryker-tmp/**`
         * above and the same fix: without it every typed rule throws the moment one exists, and
         * `npm run lint` fails on a copy of code that is already linted where it lives.
         * `.prettierignore` carries the matching list.
         */
        '.claude/**',
        /*
         * Local tooling output that is gitignored and not this codebase: `.2brain/` holds the
         * generated repo map (`.mjs` files outside the `tsconfig` project). Same failure and
         * same fix as `.claude/**` above.
         */
        '.2brain/**'
    ]),

    /**
     * Base eslint
     */
    eslint.configs.recommended,

    /**
     * Vue + Typescript presets
     */
    pluginVue.configs['flat/essential'],
    /*
     * The strict + stylistic TYPE-CHECKED tiers, matching the paired backend: the type
     * information is already built for the parser, so the rules that consume it cost almost
     * nothing extra and catch what a syntax-only pass cannot.
     */
    vueTsConfigs.strictTypeChecked,
    vueTsConfigs.stylisticTypeChecked,

    /**
     * Unicorn plugin
     */
    pluginUnicorn.configs.recommended,

    /**
     * Regular expressions: ReDoS-prone and useless patterns, unneeded groups and escapes.
     * https://ota-meshi.github.io/eslint-plugin-regexp/
     */
    pluginRegexp.configs['flat/recommended'],

    /**
     * Accessibility, at the template: the static half of what the axe sweeps check at runtime.
     *
     * axe audits a rendered page, and only the pages and states a sweep visits. The lint rules
     * read every template, rendered or not, and fail the edit rather than the e2e run — a
     * `<div @click>` with no key handler, an `<img>` with no `alt`, an `aria-` attribute that no
     * element may carry. Production templates only: `tests/` has no templates, and a `.vue`
     * fixture under a module's tests is a test double, not a page.
     *
     * The whole recommended set, nothing switched off: the rules that look at native
     * `<label>`/`<input>` pairs (`label-has-for`, `form-control-has-label`) see nothing in a
     * Vuetify component — `v-text-field` renders its own associated label — and so stay silent
     * rather than noisy here. The runtime sweep covers that gap: an unlabelled field is a
     * `critical` axe finding.
     */
    ...pluginVueA11y.configs['flat/recommended'].map((block) => ({
        ...block,
        files: ['src/**/*.vue'],
        ignores: ['src/modules/*/tests/**']
    })),

    /**
     * Escape hatches that cannot rot, in the template as in the script.
     *
     * - `reportUnusedDisableDirectives` / `reportUnusedInlineConfigs` as errors: a disable that
     *   no longer silences anything is a lie about the code, so it fails like any other finding.
     *   (ESLint's default is a warning, which `--max-warnings 0` already made fatal in CI; the
     *   explicit error makes the editor agree.)
     * - `vue/comment-directive` with `reportUnusedDisableDirectives`: the same for
     *   `<!-- eslint-disable… -->`, which the script-side option does not reach.
     * - `local/template-directive-description`: a template disable must say why, because
     *   `require-description` (below) reads script comments only.
     */
    {
        linterOptions: {
            reportUnusedDisableDirectives: 'error',
            reportUnusedInlineConfigs: 'error'
        }
    },
    {
        files: ['src/**/*.vue'],
        plugins: { local: localPlugin },
        rules: {
            'vue/comment-directive': ['error', { reportUnusedDisableDirectives: true }],
            'local/template-directive-description': 'error',
            // A static `style="…"` is a Tailwind class or a token. A bound style stays legal: it
            // hands over a computed value (a CSS variable, a measured box) a class cannot.
            'vue/no-static-inline-styles': ['error', { allowBinding: true }]
        }
    },

    /**
     * Tailwind classes against the theme: canonical spelling, conflicts, duplicates, deprecations.
     * The wiring and the knobs are in `scripts/eslint/design-config.ts` and `scripts/design-policy.ts`.
     */
    ...designLintConfig(),

    /**
     * Colours are named theme colours, never literals: `local/theme-token`. The theme file is
     * where the literals live, and tests build whatever fixtures they need.
     */
    {
        files: ['src/**/*.{ts,vue}'],
        ignores: ['src/ui/vuetify/theme.ts', 'src/**/tests/**', 'src/**/*.spec.ts'],
        plugins: { local: localPlugin },
        rules: { 'local/theme-token': DESIGN_POLICY.severity.themeToken }
    },

    /**
     * The phone strategy and touch, at the template: a dialog binds `fullscreen`, a data table is
     * the wrapper's, a `v-table` scroll region is named (`local/mobile-strategy`), and nothing is
     * reachable by hover or gesture alone (`local/no-hover-only`).
     */
    {
        files: ['src/**/*.vue'],
        ignores: ['src/**/tests/**'],
        plugins: { local: localPlugin },
        rules: {
            'local/mobile-strategy': DESIGN_POLICY.severity.mobileStrategy,
            'local/no-hover-only': DESIGN_POLICY.severity.hoverOnly
        }
    },

    /**
     * The UI guidelines the code and templates can be read for: `scripts/eslint/ui-guidelines-config.ts`.
     */
    ...uiGuidelinesConfig(localPlugin),

    /**
     * Every `eslint-disable` must say why — matching the paired backend.
     */
    comments.recommended,

    /**
     * Global parser settings
     */
    {
        languageOptions: {
            parserOptions: {
                extraFileExtensions: ['.vue']
            }
        }
    },

    /**
     * All global rules
     */
    {
        languageOptions: {
            globals: {
                ...globals.browser
            },
            ecmaVersion: 'latest',
            sourceType: 'module'
        },

        plugins: { local: localPlugin },

        rules: {
            // A comment naming a `.ts`/`.tsx` file must name one git tracks.
            'local/comment-links': 'error',
            'no-restricted-syntax': ['error', ...bannedDoubleCasts],
            // `as X` narrows a value that exists; an object literal cast to a type claims fields it
            // may not have. Type a variable, or use `satisfies`, so the compiler checks the literal.
            '@typescript-eslint/consistent-type-assertions': [
                'error',
                { assertionStyle: 'as', objectLiteralTypeAssertions: 'never' }
            ],
            // `void p` is checked like `p`: `void` alone hides a rejection.
            // Handle it at the site, or opt out on the line with a reason.
            '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
            /**
             * `src/infrastructure/utils/logger.ts` is the single console boundary, and holds the only exemptions.
             * An error with one documented exception is a policy; a warning with a disable comment
             * per call site is not.
             */
            'no-console': 'error',
            'no-debugger': 'warn',
            /** Nesting: blocks at 3 counted through callbacks, callbacks at 4; specs get 4 below. */
            'local/max-depth-through-closures': ['error', { max: 3 }],
            'max-nested-callbacks': ['error', 4],
            '@eslint-community/eslint-comments/require-description': 'error',

            ...unicornTuningRules,
            ...vueSfcConventionRules,
            ...bareStringsInTemplateRule,
            ...typeScriptStrictnessReliefRules,
            ...namingConventionRule
        }
    },
    {
        /** `describe`/`it`/hook nesting is the test runner's shape, not logic nesting. */
        files: [...ALL_SPEC_GLOBS, '**/tests/**'],
        plugins: { local: localPlugin },
        rules: {
            'max-nested-callbacks': 'off',
            'local/max-depth-through-closures': ['error', { max: 4 }]
        }
    },

    /**
     * The tier ladder and the module system, as `eslint-plugin-boundaries`: deny by
     * default, an explicit `boundaries/dependencies` policy per allowed edge, and
     * `boundaries/no-unknown-files` refuses a FILE under `src/` that no descriptor above claims —
     * the same fail-closed shape the paired backend's own `eslint.config.ts` uses.
     *
     * Checked against the RESOLVED file via `eslint-import-resolver-typescript`, not the import
     * STRING — a `.vue` file's `<script>` block, a relative `../../` path, a re-export and a
     * dynamic `import()` are all covered the same way a `@/modules/x` specifier is;
     * `eslint-plugin-vue`'s `<script>` parsing plus this resolver's `alwaysTryTypes` is
     * what makes that resolved-file check work for `.vue` files.
     */
    {
        files: ['src/**/*.{ts,vue}'],
        plugins: { boundaries },
        settings: {
            'import/resolver': {
                typescript: { alwaysTryTypes: true, project: './tsconfig.app.json' }
            },
            'boundaries/elements': boundariesElements,
            'boundaries/files': boundariesFiles
        },
        rules: {
            'boundaries/no-unknown-files': 'error',
            'boundaries/dependencies': [
                'error',
                {
                    default: 'disallow',
                    message:
                        '{{from.element.type}} may not depend on {{to.element.type}} — see docs/understand/layers.md.',
                    // Without this, same-element imports are skipped entirely (the plugin's own
                    // `isInternalDependency` default), so the own-barrel disallow and the
                    // spec-vs-own-index split above would never run — both are same-module edges.
                    checkInternals: true,
                    policies: [...layerDependencyPolicies, ...moduleDependencyPolicies]
                }
            ]
        }
    },

    /**
     * Component discipline: a `.vue` file wires, it does not call the API.
     *
     * The tiers above answer "what may this file KNOW". This one answers the other question, the
     * one that decides whether a component can be read in one sitting: **how much may it DO**.
     *
     * A component's own logic is what it renders and what it hands to a click. The call behind that
     * click belongs one step away — in a module's `store.ts` or `composables/`, or in
     * `src/infrastructure` for something no domain owns. Moving it there is not ceremony; it is what makes the call testable without
     * mounting anything, reusable by a second component, and mockable in one place.
     *
     * This rule is deliberately about `@api` rather than about line counts, because the import IS
     * the tell. Both cases it was written for were one line each and both had already grown a
     * loading ref and a toast around them:
     *
     * - `AppLanguageSwitcher` PUT the visitor's locale onto their account, which dragged the
     *   session store into a shell component that otherwise only knows about routing.
     * - `Admin.vue` made a one-off admin call next to a composable already holding its other
     *   calls, so that one was the only call nothing could test without a mount.
     *
     * Type imports stay legal (`allowTypeImports`). `import type { LoginRequest } from '@api'` is a
     * component naming the shape of a form it submits, which is vocabulary rather than behaviour —
     * and the generated types are the only honest place that shape is written down.
     *
     * `@types` gets the same treatment. `src/types/index.ts` re-exports `@api` as `export type *`
     * — a runtime value never reaches `@types` at all — so this rule exists for the day someone
     * widens that back to `export *` without reading why. The one runtime exception, a generated
     * enum a template branches on (a status badge's color, a select's options), is re-exported by
     * its owning module's `<module>/enums.ts` — a plain relative or `@/modules/*` path the group below
     * does not match.
     */
    /*
     * The base `no-restricted-imports` is deliberately NOT switched off here, though pairing the
     * two rules normally calls for it. The base rule is where every tier and module boundary above
     * is configured, and this block matches `**\/*.vue` — turning it off would silently un-enforce
     * all of them for exactly the files where most cross-boundary reach happens. The two rules
     * carry disjoint pattern lists and never report on the same import, so both stay on.
     */
    {
        files: ['**/*.vue'],
        rules: {
            '@typescript-eslint/no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            group: ['@api', '@api/*'],
                            allowTypeImports: true,
                            message:
                                'A component wires, it does not call the API. Put the call in the module’s store or composables/, or in src/infrastructure if no domain owns it, and call that from here. The test: an answer that needs a cache key (another screen reads it, it survives navigation, a write invalidates it) goes in the store; per-instance state goes in a composable. Importing a TYPE from @api is fine.'
                        },
                        {
                            group: ['@types', '@types/*'],
                            allowTypeImports: true,
                            message:
                                'A component reads generated shapes, not values, through @types. A runtime enum a template branches on lives in its module’s enums.ts; a live call still belongs in the module’s store or composables/.'
                        }
                    ]
                }
            ]
        }
    },

    /**
     * try/catch in production code is a speed bump here for the same reason as in the paired
     * backend: prefer a returned verdict or a rejection into the caller's handler, and give each
     * surviving try/catch an `eslint-disable` whose description (enforced above) says what it is
     * containing. Tests are exempt below — probing what was thrown is their job.
     */
    {
        files: ['src/**/*.{ts,mts,tsx,vue}'],
        ignores: ['src/**/__tests__/**', 'src/modules/*/tests/**'],
        rules: {
            'no-restricted-syntax': [
                'error',
                ...bannedDoubleCasts,
                bannedTryCatch,
                ...bannedLayoutReads,
                ...bannedGluedTranslations
            ]
        }
    },

    /**
     * A `domain/` table keyed by a server status restates a backend rule. The server publishes
     * what a caller may do through the record's `actions` flags; the client reads them.
     * `no-restricted-syntax` does not merge across blocks, so this one spreads every ban the
     * `src/**` block above carries.
     *
     * Blind to string comparisons (`=== 'canceled'`): the audit checklist covers those
     * (`scripts/audit/ddd-drift/SKILL.md`, class F2).
     */
    {
        files: ['src/modules/*/domain/**/*.ts'],
        ignores: ['src/**/__tests__/**', 'src/modules/*/tests/**'],
        rules: {
            'no-restricted-syntax': [
                'error',
                ...bannedDoubleCasts,
                bannedTryCatch,
                ...bannedLayoutReads,
                ...bannedGluedTranslations,
                {
                    selector:
                        "TSTypeReference[typeName.name='Record'] > TSTypeParameterInstantiation > TSTypeReference:first-child[typeName.name=/Status$/]",
                    message:
                        'A table keyed by a server status restates a backend rule. Read the record\u2019s `actions` flags instead (docs/understand/domain-layer.md).'
                }
            ]
        }
    },

    /**
     * Nesting stays at 3 levels; extract a helper for anything deeper. Two rules:
     * `local/max-depth-through-closures` counts nested blocks (`if`/`for`/`while`) through
     * callbacks, `max-nested-callbacks` counts functions passed as
     * arguments — a `.then` chain nested inside a `.then`, or an action inside `defineStore`'s setup. Specs are exempt: `describe` → `it` → a callback is their shape.
     *
     * https://eslint.org/docs/latest/rules/max-nested-callbacks
     */
    {
        files: ['src/**/*.{ts,mts,tsx,vue}'],
        ignores: ['src/**/__tests__/**', 'src/modules/*/tests/**'],
        plugins: { local: localPlugin },
        rules: {
            'local/max-depth-through-closures': ['error', { max: 3 }],
            'max-nested-callbacks': ['error', 4]
        }
    },

    /**
     * Exported API carries its own documentation, and the documentation is checked.
     *
     * docs/build/code-comments.md makes both halves a MUST and neither was guarded. What a rule can decide:
     *
     * Presence:   an exported function, interface, type or enum has a JSDoc block.
     * Accuracy:   a `@param` names a real parameter, tags are real tags, descriptions say something.
     *
     * `require-param` and `require-returns` stay OFF: docs/build/code-comments.md asks for those tags "as needed",
     * and a rule cannot read that word — it would demand a row per parameter restating a typed
     * signature. `disableMissingParamChecks` is that same "as needed" written as an option, and
     * `checkDestructured: false` keeps an options bag documented on its interface rather than at
     * every call site.
     *
     * https://github.com/gajus/eslint-plugin-jsdoc
     */
    {
        files: ['src/**/*.{ts,mts,tsx,vue}'],
        // Specs document themselves by their titles; their exports are fixtures, not API.
        ignores: ['src/**/__tests__/**', 'src/modules/*/tests/**'],

        plugins: { jsdoc: pluginJsdoc },

        // TypeScript mode: types live in the signature, so the tags are not asked to repeat them.
        settings: { jsdoc: { mode: 'typescript' } },

        rules: {
            'jsdoc/require-jsdoc': [
                'error',
                {
                    publicOnly: true,
                    require: {
                        FunctionDeclaration: true,
                        ArrowFunctionExpression: true,
                        FunctionExpression: true,
                        ClassDeclaration: true
                    },
                    contexts: [
                        'TSInterfaceDeclaration',
                        'TSTypeAliasDeclaration',
                        'TSEnumDeclaration'
                    ]
                }
            ],
            'jsdoc/check-param-names': [
                'error',
                { checkDestructured: false, disableMissingParamChecks: true }
            ],
            'jsdoc/check-tag-names': 'error',
            'jsdoc/require-param-description': 'error',
            'jsdoc/require-returns-description': 'error',
            'jsdoc/informative-docs': 'error',
            'jsdoc/require-throws': 'error'
        }
    },

    /**
     * Type-aware relief for test code, and only the relief the mocking idiom actually needs —
     * the same list the paired backend documents: probing IS the assertion in a test
     * (`no-unnecessary-condition`), a noop callback is a legitimate fixture
     * (`no-empty-function`), and `expect(mock.method)` hands methods around unbound by design.
     * The double-cast ban stays: tests are where that idiom bred.
     */
    {
        files: [
            'src/**/__tests__/**/*.{ts,tsx}',
            'src/modules/*/tests/**/*.{ts,tsx}',
            'tests/**/*.{ts,tsx}',
            '**/*.{spec,test,cy}.{ts,tsx}'
        ],
        rules: {
            '@typescript-eslint/no-unnecessary-condition': 'off',
            '@typescript-eslint/no-empty-function': 'off',
            '@typescript-eslint/unbound-method': 'off',
            '@typescript-eslint/no-dynamic-delete': 'off'
        }
    },

    /**
     * The linter's own config and the VitePress config and theme: TypeScript, but outside the project
     * the type-aware program resolves against, so that program is switched off for them —
     * everything syntax-level still applies.
     */
    {
        // `scripts/ci/*.mts`: the workflow parser is ES-module only, so that step is `.mts`, outside the project.
        files: ['eslint.config.ts', 'docs/.vitepress/**/*.{ts,mts,vue}', 'scripts/ci/*.mts'],
        extends: [tseslint.configs.disableTypeChecked],
        languageOptions: {
            globals: {
                ...globals.node
            }
        },
        rules: {
            'no-console': 'off'
        }
    },

    /**
     * CommonJS config files (e.g. .commitlintrc.cjs) run under Node, not the browser.
     */
    {
        files: ['**/*.cjs'],
        languageOptions: {
            globals: {
                ...globals.node
            },
            sourceType: 'commonjs'
        }
    },

    /**
     * Specific naming conventions for components (PascalCase)
     * WARNING: Slows down a lot
     */
    {
        files: ['**/*.vue', '**/*.tsx'],
        rules: {
            'unicorn/filename-case': [
                'error',
                {
                    case: 'pascalCase',
                    // Only the file name is PascalCase: the folders above a component are kebab.
                    checkDirectories: false
                }
            ]
        }
    },

    {
        // Scripts and the Cypress config print deliberately — a build script's output IS its
        // interface, and the shard runner reports which backend a run is talking to so a failure
        // can be reproduced. Same policy as `src/infrastructure/utils/logger.ts`: exempt the boundary
        // that owns the output, rather than disabling the rule at each call.
        files: ['scripts/**/*.ts', 'cypress.config.ts'],
        rules: {
            'no-console': 'off'
        }
    },
    {
        // Config files key objects by path glob (orval's per-output entries). Those keys are addresses, not identifiers, and
        // the tool defines their spelling — camelCasing one would just stop it matching anything.
        files: ['**/*.d.ts', '*.config.ts'],
        rules: {
            '@typescript-eslint/naming-convention': 'off'
        }
    },

    /**
     * One blank line between declarations, and between class members, so the JSDoc above each one
     * visibly belongs to the thing below it (`docs/build/code-comments.md#code-layout`). The fix puts the blank
     * line BEFORE the JSDoc. Later entries win, so the overload entries lift the requirement for a
     * signature and its implementation.
     *
     * https://eslint.style/rules/padding-line-between-statements
     * https://eslint.style/rules/lines-between-class-members
     */
    {
        files: ['**/*.{ts,mts,cts,tsx,vue,js,mjs,cjs}'],

        plugins: { '@stylistic': pluginStylistic },

        rules: {
            '@stylistic/padding-line-between-statements': [
                'error',
                {
                    blankLine: 'always',
                    prev: { selector: LAYOUT_DECLARATION },
                    next: { selector: LAYOUT_STATEMENT }
                },
                {
                    blankLine: 'always',
                    prev: { selector: LAYOUT_STATEMENT },
                    next: { selector: LAYOUT_DECLARATION }
                },
                {
                    blankLine: 'any',
                    prev: { selector: LAYOUT_OVERLOAD },
                    next: { selector: LAYOUT_STATEMENT }
                },
                {
                    blankLine: 'any',
                    prev: { selector: LAYOUT_STATEMENT },
                    next: { selector: LAYOUT_OVERLOAD }
                }
            ],
            '@stylistic/lines-between-class-members': ['error', 'always']
        }
    },

    /**
     * Tests specific eslint config
     * - Unit Tests (Vitest)
     *  - E2E Tests (Cypress)
     */
    {
        ...pluginVitest.configs.recommended,
        files: ['src/**/__tests__/*', 'tests/**/*', '**/*.{spec,test}.{ts,tsx}'],
        rules: {
            ...pluginVitest.configs.recommended.rules,
            // A blank line around each `it` / `describe`, so a spec reads as separate cases.
            // https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/padding-around-test-blocks.md
            'vitest/padding-around-test-blocks': 'error',
            'vitest/padding-around-describe-blocks': 'error'
        },
        // The e2e suites and their support files are Cypress's, not Vitest's, so all three
        // locations leave this block. A module's co-located specs are split the same way:
        // `src/modules/*/tests/` holds both suites, and only the `.spec.ts` half is Vitest's.
        ignores: ['tests/e2e/**/*', 'tests/support/e2e/**/*', 'src/modules/*/tests/e2e/**/*'],
        languageOptions: {
            parserOptions: {
                projectService: false,
                project: ['./tsconfig.vitest.json']
            }
        }
    },
    {
        ...pluginCypress.configs.recommended,
        // Every spec Cypress may run, plus the support files they import. A spec this list does
        // not reach falls through to the default parser, which has no project claiming it, and
        // lints as a parse error rather than as Cypress code.
        files: [...ALL_SPEC_GLOBS, 'tests/support/e2e/**/*.{js,ts,jsx,tsx}'],
        languageOptions: {
            parserOptions: {
                projectService: false,
                project: ['./tsconfig.cypress.json']
            }
        }
    },
    {
        /**
         * Cypress runs on Mocha, which neither `@vitest/eslint-plugin` (it skips these files) nor
         * `eslint-plugin-cypress` covers: a committed `it.only` silently drops every other spec in
         * the file, an `it.skip` hides one. Same intent as Vitest's `no-focused-tests` and
         * `no-disabled-tests`, spelled as a property ban because Mocha's API is plain properties.
         */
        files: [...ALL_SPEC_GLOBS],
        rules: {
            'no-restricted-properties': [
                'error',
                ...['it', 'describe', 'context'].flatMap((object) =>
                    ['only', 'skip'].map((property) => ({
                        object,
                        property,
                        message: `${object}.${property} leaves a Cypress spec focused or disabled; remove it before committing.`
                    }))
                )
            ]
        }
    }
);
