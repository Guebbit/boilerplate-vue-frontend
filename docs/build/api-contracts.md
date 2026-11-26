---
type: task
audience: [developer]
---

# API

This section explains the API contracts and how the FE consumes them.

## API in one view

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 50, 'rankSpacing': 65}}}%%
flowchart LR
    Spec --> Generate[Orval\nnpm run gen:api]
    Generate --> Client[contracts/rest.generated/index.ts\ntyped axios functions]
    Generate --> Schemas[contracts/rest.generated/schemas.zod.ts\nZod schemas]
    Client --> Stores[Pinia stores\ncall generated functions]
    Schemas --> Stores

    classDef contract fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef tooling fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef generated fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef app fill:#ede9fe,stroke:#7c3aed,color:#111827;
    class Spec contract;
    class Generate tooling;
    class Client,Schemas generated;
    class Stores app;
```

## What matters most here

- The contract is produced and linted by the backend. This repo (which may pair with any backend) only verifies its copy is identical (`spec-identity`) and generates from it.
- [`openapi.yaml`](./openapi-workflow.md) is the source of truth for REST — never hand-write what can be generated.
- [`asyncapi.yaml`](./asyncapi-workflow.md) is the source of truth for SSE contracts.
- The generated `contracts/rest.generated/` folder is **read-only** — `npm run gen:api` overwrites it entirely.
- Coordinate contract changes with the backend team before merging.

## Read by task

| Need                                          | Go to                                                                         |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| Change the contract or regenerate the client  | [OpenAPI Workflow](./openapi-workflow.md)                                     |
| Change SSE event contracts                    | [AsyncAPI Workflow](./asyncapi-workflow.md)                                   |
| Find where an endpoint is listed              | [Endpoints](../reference/endpoints.md)                                        |
| Understand the Admin Dashboard's backend data | [the dashboard's reads](../modules/observability-dashboard.md#the-five-reads) |
| Understand how the FE handles HTTP errors     | [Request Flow](../understand/request-flow.md)                                 |
| Understand the layer behind stores            | [Theory / Layers](../understand/layers.md)                                    |

## Consuming the generated client

Always import from the `@api` alias:

```ts
// Functions
import { listExamples, createExample } from '@api';

// Types
import type { Example, CreateExampleRequest } from '@api';

// Zod schemas: one per request body / response, named after the operation
import { CreateExampleBody, ListExamplesResponse } from '@api/schemas';
```

Call generated functions from inside Pinia stores, not from view templates:

```ts
// src/modules/example/store.ts
import { defineStore } from 'pinia';
import { listExamples } from '@api';

export const useExampleStore = defineStore('example', () => {
    const examples = ref<Example[]>([]);

    const fetchExamples = () =>
        listExamples().then(({ items }) => {
            examples.value = items;
        });

    return { examples, fetchExamples };
});
```

## API style used in this repo

- Resource-oriented URLs (`/examples`, `/examples/:id`, `/users/search`).
- Consistent shapes: the resource itself for success (a list is `{ items, meta }`, a result with nothing to say is `204`); RFC 9457 problem details (`AxiosResponseErrorData`) for errors (shaped by `src/infrastructure/http/index.ts`).
- Auth levels: `none` → `user` → `admin`.
- Treat sample entities (`users`, `examples`, `webhooks`, `admin`) as pattern examples, not product law.
