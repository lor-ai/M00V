#!/usr/bin/env bash
# M00V launcher — Electron app window + model server
set -uo pipefail
here="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
export PATH="$HOME/.local/bin:$HOME/.nvm/versions/node/v22.19.0/bin:$PATH"

Say() { zenity --error --title=M00V --width=420 --text="$1" 2>/dev/null || echo "M00V: $1" >&2; }
command -v electron >/dev/null || { Say "electron is not on the PATH."; exit 1; }

API_PORT="${M00V_API_PORT:-8777}"
srv=""

trap '[ -n "$srv" ] && kill "$srv" 2>/dev/null' EXIT
trap 'exit 143' TERM INT HUP

# Start model server if not already running
if ! curl -s -o /dev/null --max-time 1 "http://127.0.0.1:$API_PORT/health"; then
  if [ -f "$here/server/.venv/bin/python" ]; then
    cd "$here/server"
    .venv/bin/python -m uvicorn m00v_server:app --host 0.0.0.0 --port "$API_PORT" > server.log 2>&1 &
    srv=$!
  fi
fi

cd "$here"
electron . "$@" & app=$!
wait "$app"; code=$?
[ "$code" -eq 0 ] || [ "$code" -ge 128 ] || Say "M00V closed with an error ($code). Run 'electron .' in $here in a terminal to read it."
exit "$code"
