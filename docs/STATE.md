# Bramblemoor — handoff

Updated 2026-11-30 06:01 UTC. Deadline 08:00 UTC; results December 1.

## Next — owner actions

1. Check Fly billing and add a payment method if needed. The earlier API check reported no saved card and a $1 Sprites trial; billing has not been changed by the agent.
2. Review the illustrated site and film. Post the film on a qualifying social service and tag @flydotio, then submit the form. Nothing has been socially posted or submitted by the agent.
3. Copy-ready post and form fields are in local `docs/SUBMIT.md` (ignored because it is an owner handoff).

## Verified build

- Name restored to Bramblemoor, including public repository, metadata, UI, Sprites and film.
- Illustrations: six animal portraits, cutaway estate, supper, keyhole, cat flap and spot artwork. Old museum paintings and favicon removed from the current app.
- Live house: https://bramblemoor-upstairs-b6zs2.sprites.app
- Stable replay: https://bramblemoor-upstairs-b6zs2.sprites.app/evening
- Film: https://bramblemoor-upstairs-b6zs2.sprites.app/film/bramblemoor.mp4
- Download: https://github.com/emmaGH1/bramblemoor/releases/download/film/bramblemoor-film.mp4
- Local upload file: `docs/bramblemoor-film.mp4`, 118 seconds, 1920×1080, 26,162,316 bytes.
- Editable HyperFrames project: `/data/workspace/bellpull-film/film/`; review notes in its `REVIEW.md`. Source is local, not part of this repository.
- 21 unit tests pass. Production TypeScript/Vite build passes.
- Latest live end-to-end evidence: `docs/evidence/e2e-2026-11-30T05-55-25-788Z.json`. A custom restaurant request returns a plan, explicitly not a booking; real supper, leak, restore and separate-disk copy pass.
- `/`, `/house`, `/evening` checked at 390px and 1440px: no broken images or horizontal overflow.
- HyperFrames check passes with zero errors; non-blocking media-discovery and contrast warnings remain. Delivered MP4 decoded and inspected, audio peak -3.9 dB.

## Limits / friction

- Drafts and plans only: no mail-sending, purchasing, reservation or reminder tools. Fixed the prompt after the film recording produced a false booking claim. The film now visibly discloses that no reservation was made; README discloses it too.
- All visitors share downstairs. One restore can roll back other visitors' later suppers. Each visit keeps its own chat, copied leak and receipts.
- Opening thank-you scene and earlier supper background are authored. Custom errands and supper are generated through Meta Muse Spark.
- Earlier renders were interrupted. Final render was split into recoverable segments and completed successfully.
- This legacy build has no `scripts/status.mjs` or approved journey-check harness. Do not claim playbook status is green; use the named live evidence and test commands above.

## Stop condition

No new features or redesign direction changes. Keep the live house available. Owner decides when to submit; do not spend, post, contact organizers or submit without explicit approval.
