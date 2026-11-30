#!/usr/bin/env bash
# Create the three Bellpull Sprites, open the Meta connector to them, and deploy.
# Needs: a Sprites token in ~/.config/sprites/token and the Meta connector id in META_CONNECTION.
set -euo pipefail
cd "$(dirname "$0")"
T=$(cat ~/.config/sprites/token)
H="Authorization: Bearer $T"
API=https://api.sprites.dev/v1
CONN=${META_CONNECTION:-MZtvvdEKco676JxfnKv4Pw}

for n in bellpull-upstairs bellpull-downstairs bellpull-catflap; do
  curl -s -o /dev/null -w "create $n: %{http_code}\n" -X POST -H "$H" -H 'Content-Type: application/json' -d "{\"name\":\"$n\"}" $API/sprites
done

# Only Sprites named bellpull-* may use the Meta connector.
curl -s -o /dev/null -w "connector policy: %{http_code}\n" -X PUT -H "$H" -H 'Content-Type: application/json' \
  -d '{"access_policy":{"name_prefix":"bellpull"}}' $API/oauth/connections/$CONN

# The upstairs Sprite drives the others through the Sprites API, so it needs the token.
B=$(base64 -w0 ~/.config/sprites/token)
export PATH="$HOME/.local/bin:$PATH"
sprite x -s bellpull-upstairs --no-stdin -- sh -c "mkdir -p /home/sprite/.config/sprites && chmod 700 /home/sprite/.config/sprites && echo $B | base64 -d > /home/sprite/.config/sprites/token && chmod 600 /home/sprite/.config/sprites/token"

./deploy.sh --no-restart

# Run as a Sprites service so it comes back whenever a request wakes the Sprite.
curl -s -o /dev/null -w "service: %{http_code}\n" -X PUT -H "$H" -H 'Content-Type: application/json' $API/sprites/bellpull-upstairs/services/web \
  -d '{"cmd":"/.sprite/bin/bun","args":["server/index.ts"],"needs":[],"dir":"/home/sprite/bellpull","env":{"BRAMBLE_ON_SPRITE":"1","PORT":"8080","HOME":"/home/sprite","BRAMBLE_DATA":"/home/sprite/bellpull-data"},"http_port":8080}'
curl -s -o /dev/null -w "public url: %{http_code}\n" -X PUT -H "$H" -H 'Content-Type: application/json' $API/sprites/bellpull-upstairs -d '{"url_settings":{"auth":"public"}}'
curl -s -H "$H" $API/sprites/bellpull-upstairs | python3 -c 'import sys,json; d=json.load(sys.stdin); print((d.get("data") or d)["url"])'
