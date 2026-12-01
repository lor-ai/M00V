#!/usr/bin/env bash
# Start M00V's model server. Port and model choices come from the environment:
#   M00V_PORT      default 8777
#   M00V_HOST      default 127.0.0.1 (this machine only; set 0.0.0.0 to serve the local network)
#   M00V_VGGT      default facebook/VGGT-1B-Commercial (gated: accept its licence on Hugging Face, then `uv run hf auth login`)
set -euo pipefail
cd "$(dirname "$0")"
exec uv run uvicorn m00v_server:app --host "${M00V_HOST:-127.0.0.1}" --port "${M00V_PORT:-8777}"
