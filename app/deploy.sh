#!/usr/bin/env bash
# Build the web app and deploy Bramblemoor to the bramblemoor-upstairs Sprite.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:$PATH"
(cd web && bun run build >/dev/null)
TMP=$(mktemp -d)
tar czf "$TMP/bramblemoor.tgz" server web/dist
sprite file push "$TMP/bramblemoor.tgz" bramblemoor-upstairs:/home/sprite/bramblemoor.tgz >/dev/null
sprite x -s bramblemoor-upstairs --no-stdin -- sh -c 'mkdir -p ~/bramblemoor && cd ~/bramblemoor && rm -rf server web && tar xzf ~/bramblemoor.tgz'
rm -rf "$TMP"
if [ "${1:-}" != "--no-restart" ]; then
  T=$(cat ~/.config/sprites/token)
  curl -s -X POST -H "Authorization: Bearer $T" https://api.sprites.dev/v1/sprites/bramblemoor-upstairs/services/web/restart >/dev/null
fi
echo "deployed bramblemoor-upstairs"
