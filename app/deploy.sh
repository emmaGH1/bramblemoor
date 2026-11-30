#!/usr/bin/env bash
# Build the web app and deploy Bramblemoor to the bramblemoor-hall Sprite.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:$PATH"
(cd web && bun run build)
TMP=$(mktemp -d)
tar czf "$TMP/bramble.tgz" server web/dist
sprite file push "$TMP/bramble.tgz" bramblemoor-hall:/home/sprite/bramble.tgz
sprite x -s bramblemoor-hall --no-stdin -- sh -c 'mkdir -p ~/bramblemoor && cd ~/bramblemoor && rm -rf server web && tar xzf ~/bramble.tgz'
T=$(cat ~/.config/sprites/token)
curl -s -X POST -H "Authorization: Bearer $T" https://api.sprites.dev/v1/sprites/bramblemoor-hall/services/web/restart > /dev/null
rm -rf "$TMP"
echo "deployed: https://bramblemoor-hall-b6zs2.sprites.app"
