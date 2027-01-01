#!/usr/bin/env bash
# Launch a BRVI Customer Agent Envelope (Plane B) via Claude Code.
# Supports both public (Anthropic) and private (Ollama Anthropic-compatible API) modes.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PACK="${1:-}"
if [ -z "$PACK" ]; then
  echo "Usage: $0 <edgar-customer|compliance-customer> [--mode public|ollama] [--dry-run]" >&2
  exit 1
fi
shift

PACK_DIR="$SCRIPT_DIR/packs/$PACK"
if [ ! -d "$PACK_DIR" ]; then
  echo "[brvi-agents] ERROR: unknown envelope '$PACK' (expected directory under packs/)" >&2
  exit 1
fi

MODE="public"
DRY_RUN="false"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode)
      MODE="${2:-public}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN="true"
      shift
      ;;
    *)
      break
      ;;
  esac
done

export PATH="$HOME/.local/bin:$HOME/.nvm/versions/node/v22.19.0/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

case "$MODE" in
  public)
    echo "[brvi-agents] pack=$PACK mode=public"
    CMD=(claude --plugin-dir "$PACK_DIR" "$@")
    ;;
  ollama)
    OLLAMA_URL="${OLLAMA_BASE_URL:-http://localhost:11434}"
    OLLAMA_MODEL="${OLLAMA_MODEL:-qwen3.5}"
    export OLLAMA_CONTEXT_LENGTH="${OLLAMA_CONTEXT_LENGTH:-64000}"
    export ANTHROPIC_BASE_URL="$OLLAMA_URL"
    export ANTHROPIC_AUTH_TOKEN="${OLLAMA_AUTH_TOKEN:-ollama}"
    export ANTHROPIC_API_KEY=""
    echo "[brvi-agents] pack=$PACK mode=ollama url=$OLLAMA_URL model=$OLLAMA_MODEL ctx=$OLLAMA_CONTEXT_LENGTH"
    CMD=(claude --plugin-dir "$PACK_DIR" --model "$OLLAMA_MODEL" "$@")
    ;;
  *)
    echo "[brvi-agents] ERROR: unknown --mode '$MODE' (expected public | ollama)" >&2
    exit 1
    ;;
esac

if [ "$DRY_RUN" = "true" ]; then
  printf "[brvi-agents] dry-run:"
  printf " %q" "${CMD[@]}"
  printf "\n"
  exit 0
fi

exec "${CMD[@]}"
