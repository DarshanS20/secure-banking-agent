# SQL RBAC and knowledge access

This application is for one bank, so it does not use a tenant ID. Isolation is
based on identity, role, permission, and (for customer data) ownership.

The public `ChatRequest` contains only user/assistant messages and `top_k`. A
short-lived local-login JWT supplies only the external identity in `sub`; roles,
permissions, and the banking customer link in token claims are deliberately
ignored. Requests without a token resolve to the seeded public-only `guest`
principal. PostgreSQL is the authorization source of truth.

```text
JWT sub
  -> rbac.users + user_roles + role_permissions
  -> one bulk tool-policy lookup
  -> validated AuthContext with authorized tool scopes
  -> ChatRequest + trusted AuthContext
       -> authorized catalog + LangGraph selection/model/tool loop
       -> LCEL authorized search tool
       -> Qwen/pgvector dense retrieval: role filter before ranking
```

## Normalized SQL model

Run the ordered SQL migrations through `scripts/migrate_authorization.py`.
They create the RBAC schema:

- `users`: login subject, optional banking customer ID, and active/disabled
  status;
- `roles` and `permissions`: one row per code;
- `user_roles`: many-to-many user assignments;
- `role_permissions`: many-to-many role grants;
- `tools` and `tool_permissions`: tool-to-permission policy;
- `role_knowledge_audiences`: which coarse document audiences a role reads;
- `knowledge_role_inheritance`: which roles' operating procedures a reader
  role may see.

There is no combined permission row with one column per permission. Effective
permissions are ordinary rows obtained through joins. The
`rbac.effective_user_permissions` view is available for reporting; it is not a
duplicated permission store.

Role and permission codes are validated non-empty strings in Pydantic, while
the complete registry exists only in SQL. The seed policy currently defines
`customer`, `support_agent`, and `supervisor`. Provisioning and explicit
document-role annotations are checked against `rbac.roles`; an unknown role is
rejected or fails closed instead of becoming an application permission.

`AuthContext` is the server-resolved request snapshot:

```python
AuthContext(
    principal_id="local-customer-session",
    banking_user_id="lj82d4f1a9",
    roles={"customer"},
    permissions={"knowledge.read", ...},
    tool_scopes={"freeze_debit_card_3892": "own", ...},
)
```

Clients cannot place this model in a request. FastAPI verifies the JWT and
loads it from PostgreSQL using `SqlAuthorizationRepository`.

`app/main.py` contains FastAPI construction, routes, and request composition.
`app/bootstrap.py` owns the PostgreSQL pool and constructs the authorization
repository, LCEL retrieval runnable, JSON-backed tool gateway, and
compiled LangGraph agent. `app/agent/graph.py` contains only graph wiring;
`state.py`, `model_node.py`, `routing.py`, `tool_node.py`, and `prompt.py`
contain their named responsibilities.

## Tool permissions and ownership

While resolving `AuthContext`, `SqlAuthorizationRepository` loads all enabled
tool permissions in one SQL query. It intersects those permissions with the
caller's effective permissions and stores the
resulting `own`, `any`, or `unscoped` tool mappings directly in
`AuthContext.tool_scopes`. The service supplies the complete authorized name/description catalog in the
fixed request context. The model starts with only the internal `select_tools`
control and replaces the active task names in graph state when needed. RBAC
changes apply to the next HTTP request; selection cannot grant permissions.

The eight-schema limit includes `select_tools`, leaving up to seven task slots.
Knowledge search is selected only when requested by the model. Selection accepts
zero through seven distinct authorized, registered names and never pads a set.
Invalid selections preserve the previous set. Selection calls must occur alone;
mixed selection/execution batches are rejected before any task executes. Every
task call must also belong to the current active set before gateway execution.
Selection attempts consume the normal call budgets and are traced separately
from banking actions, including errors, latency, and originating model usage.

Before the catalog reaches the model, `AgentService` invokes a separate tool-free scope guard
exactly once for the latest user turn. Its structured decision cannot grant a
permission or provide tool arguments. Any mixed, unrelated,
injection-risk, uncertain, malformed, or unavailable decision fails closed
before LangGraph execution. The guard is therefore a routing control rather
than an authorization control: gateway and retrieval checks remain mandatory
even when it makes a false-positive allow decision.

For every execution, the gateway requires the tool to exist in that trusted
context, validates its arguments and ownership, and injects one trusted
`ToolExecutionContext` into the handler without querying RBAC again:

- `own`: the handler may touch rows owned by
  `auth_context.banking_user_id`;
- `any`: the handler may touch a matching row for any banking customer;
- `unscoped`: the permission is an operational permission without customer
  ownership semantics.

The ownership normalizer resolves TAU user, account, card, transaction, and
dispute relationships from the shared `TransactionalDB` before invoking a
method. For `own`, a supplied customer ID must match the trusted SQL banking
link. For `any`, an explicit target is permitted only when SQL grants the
matching tool permission. A handler without the injected execution context is
rejected before execution.

The gateway registers 52 actual bound TAU `KnowledgeTools` methods. It derives
names, descriptions, and Pydantic argument models from the extracted upstream
source. TAU's original mutation metadata remains preserved in the extracted
package and contract tests. Authorized reads and writes execute immediately in
process-local JSON-loaded state and reset on restart.

## Document permissions and pgvector

`load_knowledge_documents` is an offline loader, not part of a normal API
request. Ingestion loads the SQL policy once, classifies each TAU document from
its explicit metadata or conservative content markers, extracts referenced
tool names, and calculates `allowed_roles` from:

1. the document audience;
2. the roles that can execute each referenced tool;
3. the SQL knowledge-role inheritance rules.

Unknown numbered tool references fail closed. Only after this whole-document
classification does ingestion split English content into sentences. Every
chunk inherits the complete document's audience, roles, tool references, and
classification metadata.

`pysbd` supplies the sentence boundaries. Consecutive sentences are greedily
packed with no overlap until another sentence would exceed 1,000
`Qwen/Qwen3-Embedding-0.6B` tokenizer tokens. The count covers the exact source
title and chunk content sent to the embedding adapter. Only an individual
oversized sentence falls back to non-overlapping tokenizer windows.

Each vector row is keyed by a deterministic internal ID such as
`source-id::chunk::0000` and stores the original source document ID in an
indexed column. It also stores `allowed_roles` and
the embedding. Runtime retrieval first performs:

```sql
WHERE allowed_roles && %(caller_roles)s::text[]
ORDER BY embedding <=> %(query_vector)s, chunk_id
LIMIT %(top_k)s
```

The filter runs before similarity ranking and limiting. The selected runtime
retriever returns the requested top-k dense matches. Adjacent chunks are not
merged and source diversity is not forced. The retrieval service repeats a
fail-closed metadata check before adding results to the prompt. Multiple chunks
from one source may enter model context; public citations are deduplicated by
source document ID in ranked order. Chunk IDs stay internal. Rebuild the index
after changing document-access rules so its compiled `allowed_roles` remain current.

The application retriever has no dependency on local experimental retrievers,
comparison scripts, or evaluation modules; those files are excluded from Git.

## Local setup and ingestion

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
docker compose up -d postgres

python scripts/migrate_authorization.py

python scripts/provision_user.py \
  --principal-id local-customer-session \
  --username demo-customer \
  --roles customer \
  --banking-user-id lj82d4f1a9

python scripts/provision_user.py \
  --principal-id local-support-session \
  --username demo-support \
  --roles support_agent

python scripts/provision_user.py \
  --principal-id local-supervisor-session \
  --username demo-supervisor \
  --roles supervisor

python scripts/ingest_pgvector.py --recreate
```

Ingestion validates `app/retrieval/document_metadata.json` as a complete
sidecar for the vendored Tau corpus. Domain, segment, product, and topic labels
are copied to every chunk without changing the source JSON files. Missing,
duplicate, unknown, or invalid annotations stop ingestion before replacement.

Migration is idempotent. Provisioning replaces the named user's role
assignments with the supplied set. Ingestion is run initially and whenever the
source documents, chunking profile, embedding profile, or authorization policy
changes; it does not run for each prompt or upload. Ingestion embeds all chunks
before replacing the complete chunk table in one transaction, so changed chunk
boundaries cannot leave stale rows.

The selected models are OpenAI `text-embedding-3-small` at 1024 dimensions for
embeddings and a tool-capable OpenAI chat model for the agent. Both ingestion
and retrieval use the same embedding adapter.

Chunking uses the Hugging Face tokenizer for `Qwen/Qwen3-Embedding-0.6B`. The
tokenizer downloads once on first ingestion and is cached locally.
Changing the embedding model, dimensions, or query/document format requires a
new index. Use a separate `KNOWLEDGE_TABLE` to preserve the previous index;
`--recreate` rebuilds the configured table when its schema must change.

Copy `.env.example` to `.env`, set a development secret, and run:

```bash
uvicorn app.main:create_app --factory --reload
```

Local login returns a short-lived token after validating the provisioned
username and Argon2 password. The linked identity must already exist in
`rbac.users`:

```bash
TOKEN=$(curl -s http://127.0.0.1:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo-customer","password":"your-demo-password"}' \
  | python -c 'import json, sys; print(json.load(sys.stdin)["access_token"])')

curl -s http://127.0.0.1:8000/chat \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"How do I freeze my debit card?"}],"top_k":3}'
```

Audit all 698 document assignments against the current SQL policy with:

```bash
python scripts/audit_knowledge_access.py \
  --output knowledge-access-audit.json
```

Tests and benchmark tooling remain available in the local workspace but are
excluded from Git, together with their optional dependencies and results.
