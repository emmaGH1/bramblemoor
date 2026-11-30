#!/usr/bin/env bash
# Build the web app and deploy Bellpull to the bellpull-upstairs Sprite.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:$PATH"
(cd web && bun run build >/dev/null)
TMP=$(mktemp -d)
tar czf "$TMP/bellpull.tgz" server web/dist
sprite file push "$TMP/bellpull.tgz" bellpull-upstairs:/home/sprite/bellpull.tgz >/dev/null
sprite x -s bellpull-upstairs --no-stdin -- sh -c 'mkdir -p ~/bellpull && cd ~/bellpull && rm -rf server web && tar xzf ~/bellpull.tgz'
rm -rf "$TMP"
if [ "${1:-}" != "--no-restart" ]; then
  T=$(cat ~/.config/sprites/token)
  curl -s -X POST -H "Authorization: Bearer $T" https://api.sprites.dev/v1/sprites/bellpull-upstairs/services/web/restart >/dev/null
fi
echo "deployed bellpull-upstairs"
