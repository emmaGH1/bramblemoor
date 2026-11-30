# Try Bramblemoor

**Ask a pig butler for an awkward writing task. Then find out what the staff say about it below stairs.** The cat leaks a file. Confronting the butler restores a real Fly Sprite checkpoint, erasing the leaked lines downstairs. The cat's copy survives on another Sprite.

- [Enter the house](https://bramblemoor-upstairs-b6zs2.sprites.app/house) — no login.
- [Read a complete recorded evening](https://bramblemoor-upstairs-b6zs2.sprites.app/evening) — custom request, every call and the two-disk result.
- [Watch the film](https://github.com/emmaGH1/bramblemoor/releases/download/film/bramblemoor-film.mp4) — 1:58.

## One-minute path

1. Ask Pemberton to draft an awkward message of your own.
2. Open **The Cat Flap** when Morsel's badge appears. His excerpt cites the downstairs Sprite, file and actual line numbers.
3. Look through **The Baize Door**: only leaked lines are readable.
4. **Confront Pemberton**. Wait for the real checkpoint restore. The minutes disappear and the House Rules are amended.
5. Morsel reads both disks: the cited line is gone downstairs and remains in his copy. Open **Receipts** to inspect the actual calls and durations.

## Check the claims

| Claim | Evidence | Code / command |
|---|---|---|
| Live custom-input replies and supper use Meta Muse Spark through the Sprites connector | Gateway and downstairs-exec receipts in the recorded evening and live visit | `app/server/llm.ts`, `app/server/index.ts`; `cd app && bun e2e.ts` |
| Supper is a file on a Sprite disk, not just browser state | Cited excerpt and exec receipts | `app/server/minutes.ts`, `app/server/sprites.ts` |
| The cover-up restores a real checkpoint | Restore receipt and a subsequent read of the missing line | `app/server/sprites.ts`; latest [live test](docs/evidence/e2e-2026-11-30T05-55-25-788Z.json) |
| Morsel's copy survives independently | Both-disks proof in that test and in the recorded evening | Separate `bramblemoor-catflap` disk; `cd app && bun e2e.ts` |
| Line-number and redaction helpers behave as claimed | Named unit tests | `cd app && bun test` |

**Scope:** six characters share three Sprites. The opening thank-you scene and earlier supper background are authored; your own requests and their supper lines are generated live. Pemberton writes drafts and plans, not outside bookings or messages. The film preserves a model's false reservation claim with an explicit on-screen disclosure; the current prompt and a fresh live test correct that behavior. A shared downstairs means one visitor's restore can also erase another visitor's later supper. Restores and waking machines take time.
