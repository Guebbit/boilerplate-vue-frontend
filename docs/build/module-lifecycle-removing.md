---
type: task
audience: [developer]
---

# Removing a module

Part of [Adding & removing a module](./module-lifecycle.md): deleting a module and proving it left nothing behind.

## Removing a module

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 40, 'rankSpacing': 45}}}%%
flowchart LR
    A["1 · rm -rf<br/>src/modules/&lt;name&gt;/"] --> B["2 · npm run regenerate<br/>drops it from the registry"]
    B --> P["3 · delete its page<br/>and its two registry entries"]
    P --> C["4 · npm run complete"]
    C --> D["whatever fails is<br/><b>real coupling</b>"]
    classDef s fill:#fee2e2,stroke:#dc2626,color:#111827;
    classDef d fill:#ede9fe,stroke:#7c3aed,color:#111827;
    class A,B,C,D s;
    class P d;
```

```bash
rm -rf src/modules/<name>
npm run regenerate   # the registry (src/modules.generated.ts) drops it
rm docs/modules/<name>.md
# and any sub-pages it had, e.g. docs/modules/<name>-<flow>.md
npm run complete
```

Then drop its node from the whole map in `docs/modules/start.md`. The sidebar follows the deleted page by itself.

Deleting a module a sibling still imports fails `npm run build` at the unresolved `@/modules/<name>`
specifier, with the importing file and line named — not a blank page on whichever navigation first
crosses the gap. Drop the deleted name from the other modules' `dependsOn` too, so the coupling
rule stops naming a sibling that no longer exists. The deleted module's own `module.yaml` goes with its folder.

### Read the failures — they are not all equal

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 35, 'rankSpacing': 45}}}%%
flowchart TD
    F["something breaks"] --> Q{"what kind?"}
    Q -->|"src/ fails to type-check<br/>or the build fails"| BAD["<b>FAIL</b><br/>a tier knew which<br/>domains exist"]
    Q -->|"a dead link, a button<br/>that navigates nowhere"| WORST["<b>FAIL, and invisible</b><br/>route names are strings"]
    Q -->|"the openapi parity table"| OK["<b>correct</b><br/>the contract is shared —<br/>green would mean broken"]
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111827;
    classDef worst fill:#fecaca,stroke:#b91c1c,color:#111827;
    classDef good fill:#dcfce7,stroke:#16a34a,color:#111827;
    class BAD bad;
    class WORST worst;
    class OK good;
```

### A route name is a string — the one gate nothing else catches

This is the failure class worth remembering, because **neither the compiler, `vue-tsc`, nor lint can
see it.** The app shell addresses a module's route by name (the sign-in route, from `AppNavigation.vue` and `src/app/router/navigation.ts`). A control that names a deleted module's route navigates nowhere, and a 401 with no
sign-in route aborts the navigation and strands the visitor on a blank screen. So the shell asks
`router.hasRoute()` first.

**If you add a reference to a route by name from outside the module that declares it, guard it with
`hasRoute()`.** That is the rule; there is no type that enforces it.

### The contract is not ours alone

`openapi.yaml` is shared **byte-identically** with the paired backend. Deleting a domain here does
not delete it from the contract, so the response-schema-map spec reports the orphaned operations:

```
expected [ 'GET /notes', … ] to deeply equal []
```

**That is the parity gate working, and a green suite would mean it had stopped checking.** Trimming
the contract is a two-repo change driven from the backend, which owns the fragments the document is
assembled from — not a frontend chore.

### What it costs here

A module that imports no sibling, such as `notes`, leaves the shell intact when deleted. The contract is the one gate that fails, as above; a module that owns a permission subject, as `notes` does, also turns `permission-subject-labels.spec.ts` red while the backend declares it. A module that has siblings records its measurement in that module's page.

---

## Re-running the deletability check

Worth running deliberately after any significant change — not to prove it stays clean, but because
a deletion is exactly the moment a module's real coupling — not its declared one — shows up, and it catches breakage `lint` and a fully green suite both miss.

Run it on a throwaway copy so nothing in the repo is touched:

```bash
SB=$(mktemp -d)                                   # outside the repo
rsync -a --exclude node_modules --exclude .git ./ "$SB"/
cp -al node_modules "$SB"/node_modules            # same filesystem, or copy it
cd "$SB"

rm -rf src/modules/notes
npm run regenerate   # the registry drops them

npm run build                                     # THE assertion: does type-check and build both pass, or name real coupling
npm run lint
npm run test:unit                                 # expect the parity table red, and permission-subject-labels.spec.ts if it owned a subject
npm run test:e2e                                  # the app shell — what the build cannot see
```

The e2e run is where a deletion could leave debris. A domain's own specs go with the folder,
so what stays red is only the cross-cutting suite — and that is the point of running it: `journey`
and its like walk arcs that pass THROUGH the deleted domain, and their failure is
the honest report that the arc is gone.

Include a module the shell reads on every page and at least one depended-upon domain. Deleting a leaf proves very little.

### Why this is a procedure and not a test

Nothing in the suite runs the deletion, and that is deliberate — the interesting failures are the
ones a sweep cannot express:

- **A route addressed by name from outside its module.** A string, in a `.vue` file, that resolves
  at runtime. `hasRoute()` is the discipline; the e2e suite is the net. This is the one that
  actually bit, and no gate but a real deletion has ever found it.
- **A count calibrated to the current build.** `expect(x.length).toBeGreaterThanOrEqual(7)` is a
  copy of the module registry written as an integer, in a file that names no domain and therefore reads
  as domain-free. Assert the sweep is consistent with the disk instead, with a floor of `≥ 1`.
- **A mechanism test using a domain as sample data.** Every such import goes through a legitimate
  public surface, so no import rule can tell it from a correct one. What makes it fragile is the
  _reason_ for the import. The rule that fixed this class is a review rule, not a test:

    > A spec outside a module may **iterate** the registry. It may never **name** a domain.

    So the mechanism tests use invented domains (`public-domain`, `staff-domain`, `/widgets`) and
    invented schemas, and the per-domain facts live in `src/modules/<name>/tests/`.

What the suite does cover is the neighbouring ground: `registry.spec.ts` sweeps every enabled module
for the invariants — every navigation entry points at a route that module declares, every module
ships the same set of locales — without ever naming a domain. Two DAG-shaped checks run alongside
it rather than inside it, both at every `npm run lint`, not only in a test run: `collectModuleRoutes`
(`kernel/registry.ts`) refuses two routes sharing a name or a normalised path, at any depth; a
top-level check in `eslint.config.ts` refuses a cycle in the `dependsOn` graph itself. That is not a substitute for actually deleting a folder.

## Read next

- [Adding & removing a module](./module-lifecycle.md)
