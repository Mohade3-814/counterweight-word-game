#!/bin/sh
# Renders the four screenshot scenes in headless Chrome and saves them as JPEGs in screenshots/.
# Run from the repository root with the game served: node serve.ts --port 8137
set -e
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PORT="${PORT:-8137}"
TMP="$(mktemp -d)"
shoot() {
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1280,800 --virtual-time-budget=6000 \
    --user-data-dir="$TMP/profile" --screenshot="$TMP/$2.png" "http://localhost:$PORT/?shot=$1&seed=7" 2>/dev/null
  sips -s format jpeg -s formatOptions 82 "$TMP/$2.png" --out "screenshots/$2.jpg" >/dev/null
}
mkdir -p screenshots
shoot play 1-play
shoot intro 2-howto
shoot level 3-level
shoot over 4-results
rm -rf "$TMP"
ls -l screenshots
