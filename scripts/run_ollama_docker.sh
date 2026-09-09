#!/usr/bin/env bash
# Native inference for the optional Docker API workflow; no Python required.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
if [[ "${1:-}" == "--help" ]]; then
  echo "Usage: ./scripts/run_ollama_docker.sh"
  echo "Starts native Ollama, pulls missing configured models, and waits until Ctrl+C."
  exit 0
fi
[[ $# == 0 ]] || { echo "Unexpected argument. Use --help." >&2; exit 2; }
command -v ollama >/dev/null || { echo "Install native Ollama first." >&2; exit 1; }
[[ -f .env ]] || { echo "Copy .env.example to .env and configure JWT_SECRET first." >&2; exit 1; }
set -a
source .env
set +a
DOCKER_OLLAMA_PORT="${DOCKER_OLLAMA_PORT:-11435}"
[[ "$DOCKER_OLLAMA_PORT" =~ ^[0-9]+$ ]] && (( DOCKER_OLLAMA_PORT > 0 && DOCKER_OLLAMA_PORT < 65536 )) || {
  echo "DOCKER_OLLAMA_PORT must be between 1 and 65535." >&2; exit 1;
}
export OLLAMA_HOST="http://127.0.0.1:$DOCKER_OLLAMA_PORT"
export OLLAMA_FLASH_ATTENTION="${OLLAMA_FLASH_ATTENTION:-1}"
export OLLAMA_KV_CACHE_TYPE="${OLLAMA_KV_CACHE_TYPE:-q8_0}"
export OLLAMA_NUM_PARALLEL="${OLLAMA_NUM_PARALLEL:-1}"
if ollama list >/dev/null 2>&1; then
  echo "Ollama is already listening on $OLLAMA_HOST. Stop it or change DOCKER_OLLAMA_PORT in .env." >&2
  exit 1
fi
# Keep the client on loopback, even if the server needs a broader listener.
OLLAMA_HOST="${DOCKER_OLLAMA_BIND:-127.0.0.1}:$DOCKER_OLLAMA_PORT" ollama serve &
server_pid=$!
cleanup() { kill "$server_pid" 2>/dev/null || true; wait "$server_pid" 2>/dev/null || true; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
ready=0
for _attempt in {1..30}; do
  kill -0 "$server_pid" 2>/dev/null || break
  if ollama list >/dev/null 2>&1 && kill -0 "$server_pid" 2>/dev/null; then
    ready=1; break
  fi
  sleep 1
done
[[ "$ready" == 1 ]] || { echo "Ollama failed to start; inspect output above." >&2; exit 1; }
models=()
[[ "${GENERATION_PROVIDER:-ollama}" == "ollama" ]] && models+=("${GENERATION_MODEL:-qwen3.5:4b}")
[[ "${GUARDRAIL_PROVIDER:-ollama}" == "ollama" ]] && models+=("${GUARDRAIL_MODEL:-qwen3.5:0.8b}")
[[ "${EMBEDDING_PROVIDER:-ollama}" == "ollama" ]] && models+=("${EMBEDDING_MODEL:-qwen3-embedding:0.6b}")
if [[ ${#models[@]} == 0 ]]; then
  echo "No configured component uses Ollama; this launcher is unnecessary." >&2
  exit 1
fi
for model in "${models[@]}"; do
  if ! ollama show "$model" >/dev/null 2>&1; then
    ollama pull "$model"
  fi
done
echo "Native Ollama ready at $OLLAMA_HOST. Leave this terminal open; Ctrl+C stops it."
wait "$server_pid"
