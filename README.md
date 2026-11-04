# Secure Banking Agent

An authorization-aware banking assistant built with FastAPI, LangGraph,
PostgreSQL/pgvector, and OpenAI models. The project combines hybrid RAG
with SQL-backed RBAC, ownership enforcement, and dynamically bound tools.

The banking environment and fixtures come from
[Sierra Research's TAU2 benchmark](https://github.com/sierra-research/tau2-bench).
This is a sandbox, not a production banking system.

## Architecture

```text
Browser chat client
        │
        ▼
FastAPI: login, session and chat
        │
        ├── PostgreSQL
        │     ├── users, credentials, roles and permissions
        │     └── classified chunks and pgvector embeddings
        │
        └── Agent service
              ├── scope-guard model
              ├── LangGraph model/tool loop
              ├── hybrid retrieval: dense + BM25 + RRF
              ├── RBAC tool gateway and ownership checks
              └── TAU banking runtime (JSON-backed, in memory)
```

The system deliberately separates three kinds of state:

| State | Owner | Persistence |
| --- | --- | --- |
| Identities, credentials, RBAC policy | PostgreSQL | Persistent |
| Knowledge chunks and embeddings | PostgreSQL/pgvector | Persistent |
| Demo accounts, cards, transactions and workflow state | TAU runtime | Resets when the API restarts |

An RBAC principal is linked to a TAU customer through `banking_user_id`. The
JWT contains only the principal's stable subject; roles and permissions are
resolved from PostgreSQL on every authenticated request.

## Request lifecycle

```text
POST /chat
   │
   ├─ 1. Verify JWT and resolve current SQL permissions
   ├─ 2. Run the bounded scope-guard model
   ├─ 3. Build an RBAC-filtered catalog of available tools
   └─ 4. Start the LangGraph loop
          │
          ├─ model selects a small active tool set
          ├─ selected schemas are bound to the next model call
          ├─ gateway authorizes the concrete call and arguments
          ├─ authorized tool executes
          └─ model receives the tool result and answers or continues
```

One HTTP chat request can invoke a model several times. Reported `input_tokens`
and `output_tokens` are totals across the scope guard and all agent calls, not
the size of one prompt.

The browser sends the visible conversation on every request. Within an agent
run, previous model messages and tool results accumulate until the graph ends or
the configured model/tool-call limit is reached.

## Authorization model

Authorization happens at two complementary boundaries:

1. **Exposure filtering:** SQL permissions determine which tools appear in the
   model's authorized catalog. The model initially receives only the internal
   `select_tools` schema, then may activate at most seven task-tool schemas.
2. **Execution enforcement:** every generated tool call is treated as untrusted.
   The gateway verifies registration, current permission, ownership scope and
   validated arguments before calling the banking function.

Permission suffixes define the access scope:

- `.own` restricts a tool to the authenticated `banking_user_id`.
- `.any` allows staff to operate on a supplied customer or resource.
- Permissions without either suffix are unscoped capabilities.

For `.own` tools, the application injects trusted user identity and verifies
that referenced accounts, cards and transactions belong to that customer. The
model cannot establish authorization by inventing an identifier or role.

## RAG pipeline

Knowledge documents are classified and chunked before ingestion. Each stored
chunk includes its source metadata, embedding and allowed roles.

At query time:

1. PostgreSQL fetches only chunks whose `allowed_roles` overlap the caller's
   roles.
2. The application rechecks document authorization.
3. Exact dense similarity ranks the authorized corpus.
4. BM25 independently ranks the same corpus.
5. Reciprocal-rank fusion combines the rankings.
6. At most `top_k=15` chunks are formatted as the knowledge-search tool result.

The authorized corpus is loaded into application memory for ranking, but the
entire corpus is **not** sent to the chat model. Only the final selected chunks
enter the agent message history.

### Retrieval architecture in detail

Ingestion and retrieval are deliberately separate paths:

```text
Offline ingestion
TAU JSON documents
    → audience/tool-reference classification
    → role policy compiled into allowed_roles
    → sentence-aware chunks (maximum 1,000 tokenizer tokens, no overlap)
    → OpenAI text-embedding-3-small vectors (1,024 dimensions)
    → PostgreSQL rows containing text, metadata, roles and pgvector

Online retrieval
User query + trusted AuthContext
    → SQL allowed_roles overlap filter
    → query embedding
    → exact NumPy cosine score over authorized vectors
    ├→ top 100 dense candidates
    └→ BM25 over the authorized text corpus, top 100 candidates
    → weighted reciprocal-rank fusion (95% dense / 5% BM25, k=60)
    → authorization recheck and top 5 chunks
    → one ToolMessage returned to the agent
```

Although vectors are stored using pgvector, online dense ranking currently does
not use an approximate-nearest-neighbor PostgreSQL index. It reads the authorized
snapshot and performs exact matrix-vector cosine scoring in NumPy. BM25 is also
rebuilt for that authorized snapshot on every search. This favors simple,
immediately consistent authorization semantics for the small benchmark corpus,
not large-corpus throughput.

The approximate work per search is therefore:

- SQL transfer: all authorized chunks and their vectors
- Dense ranking: `O(authorized_chunks × embedding_dimensions)`
- BM25 construction and scoring: linear in the authorized corpus text
- Fusion: at most 100 candidates from each ranking
- LLM context contribution: only the final one to five chunks

### Measured retrieval quality

The latest local comparison used 97 TAU task-instruction queries, 709 chunks and
697 chunks authorized for the evaluation role. Required TAU documents were used
as relevance labels. The currently configured Qwen3 0.6B embeddings substantially
outperformed the earlier Nomic baseline:

| Embedding/retriever | Recall@5 | MRR@5 |
| --- | ---: | ---: |
| Nomic 512-dimensional dense | 13.03% | 0.5196 |
| Qwen3 0.6B 1,024-dimensional dense | 24.29% | 0.7345 |
| Current tuned hybrid, all 97 queries | 25.08% | 0.7443 |
| Current tuned hybrid, 29-query validation subset | 27.68% | 0.7011 |
| Dense baseline, same validation subset | 27.53% | 0.7040 |

The tuned hybrid configuration improves full-set Recall@5 and MRR@5 over the
dense baseline. The evaluation measures whether required source documents appear
in the first five results.

Runtime spans separately measure query embedding, dense matrix scoring, BM25,
RRF, authorization/formatting and each model invocation. This keeps retrieval
latency separate from model-generation latency.

## Quick start

Requirements:

- Python 3.12
- Docker Desktop or another compatible Docker engine
- An `OPENAI_API_KEY` for chat and embedding models

Create `.env` from `.env.example` and replace `JWT_SECRET` with a random value of
at least 32 characters:

```bash
cp .env.example .env
openssl rand -hex 32
```

Place the generated value in `.env`, then run:

```bash
./scripts/run_local.sh
```

The launcher prepares the local environment, rebuilds the knowledge index when
needed, starts the services, and prints the browser URL and demo credentials.

After the initial ingestion, reuse the existing index:

```bash
./scripts/run_local.sh --skip-ingest
```

Open [http://localhost:8000](http://localhost:8000). Press **Ctrl+C** to stop the
API. Stop PostgreSQL separately with
`docker compose stop postgres`.

## Model configuration

The default `.env.example` uses OpenAI for generation, guardrail
classification and embeddings:

```dotenv
OPENAI_API_KEY=
GENERATION_PROVIDER=openai
GENERATION_MODEL=gpt-4.1-mini
GENERATION_MAX_OUTPUT_TOKENS=4096

GUARDRAIL_PROVIDER=openai
GUARDRAIL_MODEL=gpt-4.1-nano

EMBEDDING_PROVIDER=openai
EMBEDDING_MODEL=text-embedding-3-small
EMBEDDING_DIMENSIONS=1024
KNOWLEDGE_TABLE=knowledge_documents
```

Never commit `.env`, API keys, real banking records or secrets.

The optional hierarchical index uses structure-aware source sections, reviewed
metadata and cumulative comparison evidence. See [implementation and user-run
benchmark commands](docs/HIERARCHICAL_RAG.md). The existing table remains active
until explicit promotion.

## Docker workflow

The containerized workflow runs PostgreSQL and FastAPI in Docker.

Complete the explicit [first-time Docker setup](docs/DOCKER.md#first-time-setup),
then start the API:

```bash
docker compose --profile docker up -d --wait api
docker compose logs -f api
```

The API container performs a read-only startup preflight.

## Important configuration limits

| Setting | Default | Meaning |
| --- | ---: | --- |
| `AGENT_MAX_MODEL_CALLS` | 8 | Maximum agent-model calls in one chat request |
| `AGENT_MAX_TOOL_CALLS` | 12 | Maximum generated tool calls in one request |
| `AGENT_BOUND_TOOL_LIMIT` | 8 | `select_tools` plus at most seven active task schemas |
| `CHUNKING_STRATEGY` | `structure` | Heading/block-aware source-local sectioning (`sentence` retains the legacy path) |
| `CHUNK_TARGET_TOKENS` | 350 | Packing target for compatible blocks under one heading |
| `CHUNK_SOFT_LIMIT` | 500 | Normal maximum for a structured child section |
| `CHUNK_TOKEN_LIMIT` | 750 | Hard maximum for an indivisible section or fallback split |
| `HYBRID_CANDIDATE_POOL_SIZE` | 100 | Candidate depth used by dense and lexical ranking |
| `HYBRID_METADATA_WEIGHT` | 0.40 | Advisory metadata branch weight selected by the retrieval sweep |

## Testing

Run the deterministic suite and static checks:

```bash
.venv/bin/ruff check app tests
.venv/bin/ruff format --check app tests
.venv/bin/pytest -q tests --ignore=tests/integration
node --check app/web/app.js
```

Service-backed tests are kept under `tests/integration/` and run separately.

## Local endpoints

| Service | Address |
| --- | --- |
| Chat application | [localhost:8000](http://localhost:8000) |
| OpenAPI documentation | [localhost:8000/docs](http://localhost:8000/docs) |
| Health check | [localhost:8000/health](http://localhost:8000/health) |
| PostgreSQL | `localhost:55432` |

Detailed container setup and operational caveats are in [docs/DOCKER.md](docs/DOCKER.md).
The extracted benchmark attribution and license are in
[third_party/tau_banking/UPSTREAM.md](third_party/tau_banking/UPSTREAM.md) and
[third_party/tau_banking/LICENSE](third_party/tau_banking/LICENSE).

Task-based model routing and local Qwen RAG reranking are described in [Model routing and Qwen reranking](docs/MODEL_ROUTING_AND_QWEN_RERANKING.md). Both are independently configurable.

## Running on Microsoft Foundry

Every model call (agent, guardrail, routing, reranker, query planner, embeddings) uses the
OpenAI SDK, so Foundry works by pointing it at your resource:

```
OPENAI_API_KEY=<Foundry key>
OPENAI_BASE_URL=https://<resource>.openai.azure.com/openai/v1/
```

Create a Foundry deployment for each model named in `.env` and keep the deployment name equal
to the model name. Using the same embedding model and dimensions keeps the existing index valid.

To ingest from Azure Blob Storage, upload the knowledge `*.json` documents to a container and set
`AZURE_STORAGE_CONNECTION_STRING` (plus `KNOWLEDGE_BLOB_CONTAINER` / `KNOWLEDGE_BLOB_PREFIX`),
then run `python -m app.retrieval.li.ingest`. Unset, ingestion reads the local directory.
