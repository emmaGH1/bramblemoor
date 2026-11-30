<p align="center"><img src="app/web/public/art/logo-mark.webp" width="96" height="96" alt=""></p>

<h1 align="center">Bramblemoor</h1>

<p align="center"><b>Ring for staff.</b> A household of AI agents (a pig butler, a goose housekeeper, a ferret, a carthorse and a duckling) on Fly Sprites. They see to your errands.<br/>Then they go below stairs for supper, and talk about you.</p>

<p align="center">
  <a href="https://bramblemoor-upstairs-b6zs2.sprites.app"><b>Try it →</b></a> ·
  <a href="https://bramblemoor-upstairs-b6zs2.sprites.app/evening"><b>Read a recorded evening</b></a> ·
  <a href="https://github.com/emmaGH1/bramblemoor/releases/tag/film"><b>Watch the film (1:58)</b></a> ·
  <a href="#run-it-yourself"><b>Run it yourself</b></a>
</p>

Built for [Fly.io Hacksgiving 2026](https://fly.io/hacksgiving/). **Connector: Meta (Muse Spark).** Three Sprites: `bramblemoor-upstairs`, `bramblemoor-downstairs`, `bramblemoor-catflap`.

![Bramblemoor](docs/screenshots/landing.png)

## An evening at Bramblemoor

1. **You ring.** Pemberton, the butler, does your errand properly. He also adds one small remark you'll be thinking about later.
   > **You:** Write an email thanking my team. Make it sound like it came from me.
   > **Pemberton:** Draft's ready. I left the signature blank so you can honestly say we both worked on it.
   > **You:** Was that a dig?
   > **Pemberton:** Sorry. I can sign it too. I misunderstood how personal you wanted this to be.
2. **Supper is served.** Below stairs, the staff (Pemberton, Mrs Ledger, Tally, Hob and Sprout) discuss **your exact request**. The lines are written to `~/supper/minutes.md` on the `bramblemoor-downstairs` Sprite. Through the keyhole you can see who is talking and how many lines are about you. You can't read a word.
3. **The cat talks.** Morsel slides you the minutes, cited by Sprite, file and line number. He isn't doing it for you. Pemberton ate his deviled egg, and it was labelled. There was a flag.
4. **The cover-up.** Confront Pemberton and the staff **restore the downstairs Sprite to the checkpoint taken just before supper**. The minutes are gone, and the House Rules on the wall have been repainted: *"All Staff are equal, but awake Staff are more equal than others."* Pemberton has no idea what you mean. Morsel kept a copy on **his own Sprite**.

![The Baize Door: the kitchen through the keyhole, every line redacted except what Morsel leaked](docs/screenshots/baize-door.png)

![After the cover-up: the cited line is gone downstairs and still in Morsel's copy, with every call on the receipt](docs/screenshots/proof.png)

## Try it yourself (60 seconds)

1. Open the [house](https://bramblemoor-upstairs-b6zs2.sprites.app/house) and ask Pemberton for something awkward of your own, such as *"Book me a table for one on Friday."*
2. Wait for the red badge on **The Cat Flap**. Morsel's excerpt quotes the staff discussing **your** request, and gives the file and line numbers.
3. Open **The Baize Door**. Everything is redacted except what Morsel leaked.
4. Press **Confront Pemberton**, then look again. The lines are gone, the counter drops, and the rules have changed.
5. Morsel then reads **both disks** for you: the cited line is gone from `bramblemoor-downstairs` and still at a numbered line on `bramblemoor-catflap`.
6. Open **Receipts**. Every Sprites and gateway call your evening caused is listed, with its timing and result, including the restore.

## What's real

| You see | What actually happens |
|---|---|
| Staff status lamps (awake, dozing, asleep) | Read live from the Sprites API for the three Sprites |
| Pemberton's replies to your own requests | Muse Spark through the **Meta Sprites connector**, called from `bramblemoor-upstairs`. The key lives in Fly's gateway; no Sprite holds it, and only Sprites named `bramblemoor-*` may use it |
| Supper | The staff's lines are generated **on `bramblemoor-downstairs`** (it curls the connector itself) and appended to `~/supper/minutes.md` on that Sprite's disk |
| Morsel's leak | A verbatim excerpt of that file, with real line numbers |
| The cover-up | `POST /v1/sprites/bramblemoor-downstairs/checkpoint` before supper, then `POST …/checkpoints/{id}/restore` when you confront him. `RULES.md` is repainted and checkpointed again |
| Morsel's copy | A file in `~/under-the-fridge/` on `bramblemoor-catflap`. A restore of downstairs can't reach another Sprite's disk |
| Both disks | After the restore, the server reads the exact cited line on both Sprites (`sed -n`) and shows the result |
| Receipts | Every call above, logged per visit with timing and response ([sample](docs/evidence/receipts-sample.json)) |

**[A recorded evening](https://bramblemoor-upstairs-b6zs2.sprites.app/evening)** follows one custom errand ("Write a short apology to my neighbour for the noise from my party last night") through supper, the restore and both disks, with every call. Evidence from real evenings is in [`docs/evidence/`](docs/evidence): end-to-end runs against the live house (`cd app && bun e2e.ts`) and the receipts from the evening recorded for the film.

## How it's built

```
 browser ──https──▶ bramblemoor-upstairs  (Bun service, http_port 8080, public URL)
                     │  Pemberton ──────────▶ Meta connector (Muse Spark) via the Sprites gateway
                     │
                     ├─ Sprites API: checkpoint / exec / restore ─▶ bramblemoor-downstairs
                     │                                              ~/supper/minutes.md
                     │                                              ~/RULES.md
                     │                                              (the staff curl the connector from here)
                     └─ Sprites API: exec ─▶ bramblemoor-catflap   ~/under-the-fridge/*.md
```

- [`app/server/index.ts`](app/server/index.ts): visits, Pemberton, supper, the leak, the cover-up, receipts.
- [`app/server/sprites.ts`](app/server/sprites.ts): Sprites API client (status, exec with retries, checkpoint, restore), plus a receipt for every call.
- [`app/server/llm.ts`](app/server/llm.ts): Muse Spark through the Meta connector, placed from the speaking agent's own Sprite.
- [`app/server/minutes.ts`](app/server/minutes.ts): pure helpers for line numbers and redaction.
- [`app/server/script.ts`](app/server/script.ts): the written lines, the House Rules and the prompts.
- [`app/web/src`](app/web/src): the landing page, the house (Study, Cat Flap, Baize Door) and the Receipts panel.

**Writing the jokes.** The opening exchange, Morsel and the cover-up are written by hand. Muse Spark writes Pemberton's work and his remark for any new request, and the supper lines about it. Both prompts include worked examples and one rule: *a line that could be about anyone is a failure.*

## Tests

```bash
cd app && bun test     # 21 unit tests
cd app && bun e2e.ts   # rings the live house, confronts Pemberton, checks both disks; saves evidence
```

The tests cover the line numbers Morsel cites (in the minutes and in his copy), redaction through the keyhole, minutes disappearing after a restore, the exec stream decoder, retries while a Sprite wakes, the receipts, and checkpoint and restore parsing.

## Known limits

- **Drafts, not outside actions.** Pemberton writes and plans; he has no booking, email-sending, purchasing or reminder tools. The film's restaurant response is an uncorrected model claim from the recording, not an actual reservation. The current prompt explicitly forbids claiming such actions were completed.
- **One household.** Every visitor shares the same downstairs Sprite, so a confrontation also rolls back any supper that happened after its checkpoint, including other visitors'. Your chats, leaks and receipts are your own.
- **Restores aren't instant.** In our runs a restore took from about 2 to 50 seconds, depending on the platform at the time. Pemberton tells you he is "just checking downstairs" while it runs, and the Receipts show the real duration.
- **A sleeping house wakes slowly.** After a long idle, the first supper can take around 30 seconds while the Sprites wake.
- **The opening scene is scripted.** The thank-you email and its supper are written by hand so the first impression is reliable. Everything you ask for yourself is generated live.

## Run it yourself

You need a Sprites token in `~/.config/sprites/token` and a Meta connector in your Sprites dashboard (put its id in `META_CONNECTION`).

```bash
cd app/web && bun install && cd ..
./setup-house.sh   # creates the three Sprites, opens the connector to bramblemoor-*, deploys, prints the URL
./deploy.sh        # later deploys
```

The server runs on `bramblemoor-upstairs` as a Sprites **service** with `http_port: 8080`, so a request that wakes the Sprite brings it back.

## Credits

- Illustrations: made for Bramblemoor in one ink-and-risograph style, art-directed by us and generated with OpenAI image generation. See [`app/web/public/art/CREDITS.md`](app/web/public/art/CREDITS.md).
- Narration: ElevenLabs. Music: ElevenLabs Music.
- Inspired by Orwell's *Animal Farm*, whose final scene has the animals watching dinner through a window. The staff are animals in livery, and the butler is a pig. No characters are borrowed.
