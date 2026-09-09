#!/usr/bin/env bash

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

REBUILD_INDEX=1
if [[ "${1:-}" == "--skip-ingest" ]]; then
  REBUILD_INDEX=0
elif [[ "${1:-}" == "--help" ]]; then
  echo "Usage: ./scripts/run_local.sh [--skip-ingest]"
  echo
  echo "Runs PostgreSQL, configured model backends, RBAC, demo identity, ingestion,"
  echo "and the FastAPI chat application. Use --skip-ingest after the first run."
  exit 0
elif [[ -n "${1:-}" ]]; then
  echo "Unknown option: $1" >&2
  exit 2
fi

if [[ ! -x .venv/bin/python ]]; then
  command -v python3.12 >/dev/null || {
    echo "Python 3.12 is required." >&2
    exit 1
  }
  python3.12 -m venv .venv
  .venv/bin/pip install -r requirements.txt
fi
if ! .venv/bin/python -c \
  'import docstring_parser, fastapi, google.genai, langchain_google_genai, langgraph, loguru, pgvector, pysbd, third_party.tau_banking, transformers' >/dev/null 2>&1; then
  .venv/bin/pip install -r requirements.txt
fi

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

set -a
source .env
set +a

PRINCIPAL_ID="${PRINCIPAL_ID:-local-customer-session}"
BANKING_USER_ID="${BANKING_USER_ID:-lj82d4f1a9}"
DEMO_USERNAME="${DEMO_USERNAME:-demo-customer}"
DEMO_PASSWORD="${LOCAL_LOGIN_PASSWORD:-$(.venv/bin/python -c 'import secrets; print(secrets.token_urlsafe(18))')}"
GENERATION_MODEL="${GENERATION_MODEL:-qwen3.5:4b}"
GENERATION_PROVIDER="${GENERATION_PROVIDER:-ollama}"
GUARDRAIL_MODEL="${GUARDRAIL_MODEL:-qwen3.5:0.8b}"
GUARDRAIL_PROVIDER="${GUARDRAIL_PROVIDER:-ollama}"
EMBEDDING_MODEL="${EMBEDDING_MODEL:-qwen3-embedding:0.6b}"
EMBEDDING_PROVIDER="${EMBEDDING_PROVIDER:-ollama}"
APP_PORT="${APP_PORT:-8000}"
export LATENCY_TRACING_ENABLED="${LATENCY_TRACING_ENABLED:-true}"
export OLLAMA_BASE_URL="${OLLAMA_BASE_URL:-http://127.0.0.1:11435}"
export OLLAMA_HOST="$OLLAMA_BASE_URL"
export OLLAMA_FLASH_ATTENTION="${OLLAMA_FLASH_ATTENTION:-1}"
export OLLAMA_KV_CACHE_TYPE="${OLLAMA_KV_CACHE_TYPE:-q8_0}"
export OLLAMA_NUM_PARALLEL="${OLLAMA_NUM_PARALLEL:-1}"

NEEDS_OLLAMA=0
OLLAMA_MODELS=()
if [[ "$GENERATION_PROVIDER" == "ollama" ]]; then
  NEEDS_OLLAMA=1
  OLLAMA_MODELS+=("$GENERATION_MODEL")
fi
if [[ "$GUARDRAIL_PROVIDER" == "ollama" ]]; then
  NEEDS_OLLAMA=1
  OLLAMA_MODELS+=("$GUARDRAIL_MODEL")
fi
if [[ "$EMBEDDING_PROVIDER" == "ollama" ]]; then
  NEEDS_OLLAMA=1
  OLLAMA_MODELS+=("$EMBEDDING_MODEL")
fi
if [[ "$GENERATION_PROVIDER" == "gemini" || "$GUARDRAIL_PROVIDER" == "gemini" || "$EMBEDDING_PROVIDER" == "gemini" ]]; then
  if [[ -z "${GEMINI_API_KEY:-}" ]]; then
    echo "GEMINI_API_KEY is required when a Gemini provider is selected." >&2
    exit 1
  fi
fi

# This launcher owns Ollama only when a selected component requires it.
if [[ "$NEEDS_OLLAMA" == "1" ]]; then
  .venv/bin/python -c '
import sys
from urllib.parse import urlparse
url = urlparse(sys.argv[1])
if (url.scheme != "http" or url.hostname != "127.0.0.1" or not url.port
        or url.path or url.query or url.fragment or url.username or url.password):
    sys.exit("run_local.sh requires OLLAMA_BASE_URL=http://127.0.0.1:<port>")
' "$OLLAMA_BASE_URL"
fi

command -v docker >/dev/null || {
  echo "Docker is required." >&2
  exit 1
}
if [[ "$NEEDS_OLLAMA" == "1" ]]; then
  command -v ollama >/dev/null || {
    echo "Ollama is required by the selected providers." >&2
    exit 1
  }
fi

docker compose up -d postgres
for _attempt in {1..30}; do
  if docker compose exec -T postgres \
    pg_isready -U postgres -d agentic_rag >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
docker compose exec -T postgres \
  pg_isready -U postgres -d agentic_rag >/dev/null

OLLAMA_SERVER_PID=""
cleanup() {
  if [[ -n "$OLLAMA_SERVER_PID" ]]; then
    kill "$OLLAMA_SERVER_PID" 2>/dev/null || true
    wait "$OLLAMA_SERVER_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if [[ "$NEEDS_OLLAMA" == "1" ]]; then
  if ollama list >/dev/null 2>&1; then
    echo "Reusing the Ollama server already running at $OLLAMA_BASE_URL."
  else
    OLLAMA_LOG_FILE="$PROJECT_ROOT/artifacts/logs/ollama.log"
    mkdir -p "$(dirname "$OLLAMA_LOG_FILE")"
    ollama serve >> "$OLLAMA_LOG_FILE" 2>&1 &
    OLLAMA_SERVER_PID=$!
    OLLAMA_READY=0
    for _attempt in {1..30}; do
      if ! kill -0 "$OLLAMA_SERVER_PID" 2>/dev/null; then
        break
      fi
      if ollama list >/dev/null 2>&1 && kill -0 "$OLLAMA_SERVER_PID" 2>/dev/null; then
        OLLAMA_READY=1
        break
      fi
      sleep 1
    done
    if [[ "$OLLAMA_READY" != "1" ]]; then
      echo "Dedicated Ollama server failed to start. See $OLLAMA_LOG_FILE" >&2
      exit 1
    fi
    echo "Started Ollama at $OLLAMA_BASE_URL (Flash Attention=$OLLAMA_FLASH_ATTENTION, KV cache=$OLLAMA_KV_CACHE_TYPE, parallel=$OLLAMA_NUM_PARALLEL)"
  fi

  for model in "${OLLAMA_MODELS[@]}"; do
    if ! ollama list | awk 'NR > 1 {print $1}' | grep -Fxq "$model"; then
      ollama pull "$model"
    fi
  done
fi

.venv/bin/python scripts/migrate_authorization.py
LOCAL_LOGIN_PASSWORD="$DEMO_PASSWORD" .venv/bin/python scripts/provision_user.py \
  --principal-id "$PRINCIPAL_ID" \
  --username "$DEMO_USERNAME" \
  --roles customer \
  --banking-user-id "$BANKING_USER_ID"

if [[ "$REBUILD_INDEX" == "1" ]]; then
  echo "Embedding ingestion: provider=$EMBEDDING_PROVIDER model=$EMBEDDING_MODEL batch_size=${EMBEDDING_BATCH_SIZE:-8} table=${KNOWLEDGE_TABLE:-knowledge_documents_qwen3_06b}"
  .venv/bin/python scripts/ingest_pgvector.py --recreate
fi

API_LOG_FILE="$PROJECT_ROOT/artifacts/logs/api.log"
mkdir -p "$(dirname "$API_LOG_FILE")"
touch "$API_LOG_FILE"

echo
echo "Chat UI: http://127.0.0.1:${APP_PORT}"
echo "API and latency logs: $API_LOG_FILE (tracing: $LATENCY_TRACING_ENABLED)"
echo "Development login username: $DEMO_USERNAME"
echo "Development login password: $DEMO_PASSWORD"
echo
echo "Use these credentials on the login screen. Press Ctrl+C to stop the API and any managed local model server."

.venv/bin/uvicorn app.main:create_app \
  --factory \
  --reload \
  --log-level info \
  --host 127.0.0.1 \
  --port "$APP_PORT" > >(tee -a "$API_LOG_FILE") 2>&1
