#!/bin/bash
# M00V_DECK launcher: starts the graph server and opens the viewer.
#   M00V_DECK_LAUNCH.sh           the real cards (M00V_DECK_DATA.jsonl)

DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${M00V_DECK_PORT:-5181}"
DATA="$DIR/M00V_DECK_DATA.jsonl"

fuser -k "$PORT/tcp" 2>/dev/null
sleep 0.5

echo "M00V_DECK on http://127.0.0.1:$PORT"
echo "cards: $DATA"

python3 "$DIR/M00V_DECK_LOOP.py" --mynd "$DATA" view --port "$PORT" &
SERVER_PID=$!
sleep 1
xdg-open "http://127.0.0.1:$PORT" 2>/dev/null || echo "open http://127.0.0.1:$PORT in your browser"

echo "Ctrl+C to stop"
wait $SERVER_PID
