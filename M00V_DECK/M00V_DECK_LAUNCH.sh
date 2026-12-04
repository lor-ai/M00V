#!/bin/bash
# M00V-MYND launcher: starts the graph server and opens the viewer.
#   M00V-MYND_launch.sh           the real cards (M00V-MYND_data.jsonl)
#   M00V-MYND_launch.sh dummy     the test cards (M00V-MYND_data-dummy.jsonl, remade by M00V-MYND_dummy.py)

DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${M00V_MYND_PORT:-5181}"
DATA="$DIR/M00V-MYND_data.jsonl"

if [ "$1" = "dummy" ]; then
  python3 "$DIR/M00V-MYND_dummy.py" || { echo "could not make the dummy cards"; read -r; exit 1; }
  DATA="$DIR/M00V-MYND_data-dummy.jsonl"
fi

fuser -k "$PORT/tcp" 2>/dev/null
sleep 0.5

echo "M00V-MYND on http://127.0.0.1:$PORT"
echo "cards: $DATA"

python3 "$DIR/M00V-MYND_loop.py" --mynd "$DATA" view --port "$PORT" &
SERVER_PID=$!
sleep 1
xdg-open "http://127.0.0.1:$PORT" 2>/dev/null || echo "open http://127.0.0.1:$PORT in your browser"

echo "Ctrl+C to stop"
wait $SERVER_PID
