# Agentic RAG Banking Assistant

Banking assistant built with FastAPI, LangGraph, provider-neutral Ollama/Gemini
models, and PostgreSQL/pgvector.

## Run locally

Install **Python 3.12** and **Docker Desktop** (keep it running). Install
**Ollama** only when at least one configured component uses the Ollama provider.
Run all commands from the project root.

Before the first run, copy `.env.example` to `.env` if it does not exist. Set
`JWT_SECRET` to a random value of at least 32 characters (`openssl rand -hex 32`).

```bash
./scripts/run_local.sh
```

This prepares Python dependencies, starts PostgreSQL and any required local model
server, sets up the database and demo login, indexes documents, and starts the app.
The first run takes longer because of downloads and indexing.

**Open [http://localhost:8000](http://localhost:8000)** and use the login credentials
printed in the terminal.

For subsequent runs, reuse the existing index:

```bash
./scripts/run_local.sh --skip-ingest
```

The launcher prints a new demo password each run unless `LOCAL_LOGIN_PASSWORD` is
set in `.env`. Press **Ctrl+C** to stop the app and any managed Ollama server; stop PostgreSQL with
`docker compose stop postgres`.

## Use Gemini

Create a Gemini Developer API key in [Google AI Studio](https://aistudio.google.com/app/apikey),
then place it only in the untracked `.env` file:

```dotenv
GEMINI_API_KEY=your-key-here
GENERATION_PROVIDER=gemini
GENERATION_MODEL=gemini-3.7-flash
```

Keep the guard and embeddings local for the least API usage:

```dotenv
GUARDRAIL_PROVIDER=ollama
GUARDRAIL_MODEL=qwen3.5:0.8b
EMBEDDING_PROVIDER=ollama
EMBEDDING_MODEL=qwen3-embedding:0.6b
EMBEDDING_DIMENSIONS=1024
KNOWLEDGE_TABLE=knowledge_documents_qwen3_06b
```

For a fully Gemini-backed generation and retrieval configuration, create a
separate index rather than overwriting the Qwen vectors:

```dotenv
GENERATION_PROVIDER=gemini
GENERATION_MODEL=gemini-3.7-flash
GUARDRAIL_PROVIDER=gemini
GUARDRAIL_MODEL=gemini-3.1-flash-lite
EMBEDDING_PROVIDER=gemini
EMBEDDING_MODEL=gemini-embedding-001
EMBEDDING_DIMENSIONS=768
KNOWLEDGE_TABLE=knowledge_documents_gemini_001_768
```

Run `./scripts/run_local.sh` without `--skip-ingest` once after changing the
embedding model or table. Gemini free-tier availability and quotas vary by project;
inspect the current values in [AI Studio](https://aistudio.google.com/rate-limit).
Free-tier requests may be used by Google to improve its products, so use only the
synthetic benchmark data and never real banking records. Never commit `.env` or
place the key in source code, Compose YAML, logs, or benchmark artifacts.

After setting the key, verify chat function calling and embeddings with the
opt-in live checks (these consume free-tier quota):

```bash
set -a; source .env; set +a
RUN_GEMINI_TESTS=1 .venv/bin/python -m pytest -q \
  tests/integration/test_live_gemini.py
```

## Run with Docker

Docker runs the app and PostgreSQL. If configured, Ollama runs natively on the Mac.
Host Python is not required. Complete the [one-time Docker setup](docs/DOCKER.md#first-time-setup)
first; migrations, login provisioning, and indexing are explicit setup steps.

For a configuration that uses Ollama, start everything in two terminals:

```bash
# Terminal 1: native Ollama
./scripts/run_ollama_docker.sh

# Terminal 2: app and PostgreSQL
docker compose --profile docker up -d --wait api
```

View logs with `docker compose logs -f api`. Stop containers with
`docker compose --profile docker stop api postgres`, and press **Ctrl+C** in the
Ollama terminal. Gemini-only configurations do not need the first terminal. Run
only one workflow at a time.

## Local addresses

| Service | Address |
| --- | --- |
| Chat app | [localhost:8000](http://localhost:8000) |
| API documentation | [localhost:8000/docs](http://localhost:8000/docs) |
| Health check | [localhost:8000/health](http://localhost:8000/health) |
| PostgreSQL | `localhost:55432` — database `agentic_rag`, user/password `postgres` |
| Ollama API | `http://localhost:11435` |

Settings are in `.env`. Database users and knowledge persist; demo banking changes
and pending payments reset when the app restarts.

Banking tools and fixtures come from [Sierra Research's TAU2 benchmark](https://github.com/sierra-research/tau2-bench).
See [upstream attribution](third_party/tau_banking/UPSTREAM.md) and [license](third_party/tau_banking/LICENSE).
