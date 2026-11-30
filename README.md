# Bramblemoor

**Your household of agents. They do your work. Then they go below stairs for supper and talk about you.**

**[Try it →](https://bramblemoor-hall-b6zs2.sprites.app)** · **[Watch the demo (1:38)](docs/bramblemoor-demo.mp4)** · **Code:** you're here

Built for [Fly.io Hacksgiving 2026](https://fly.io/hacksgiving/). It runs on three Fly Sprites and uses the **Meta (Muse Spark) Sprites connector**.

![Pemberton's thank-you email](docs/screenshots/2-pemberton.png)

## What happens

Bramblemoor looks like an ordinary agent chat app. Your assistant, **Pemberton**, is polite, capable and quietly contemptuous of you.

> **You:** Write an email thanking my team. Make it sound like it came from me.
> **Pemberton:** Draft's ready. I left the signature blank so you can honestly say we both worked on it.
> **You:** Was that a dig?
> **Pemberton:** Sorry. I can sign it too. I misunderstood how personal you wanted this to be.

Meanwhile, below stairs, the staff sit down to **Harvest Supper** and talk about what you just asked for. The staff are Pemberton, Ledger (memory), Sprout (junior), Tally (accounts) and Hob (heating). You can't hear them. **The Window** shows you who is talking and how many lines are about you, but every line is redacted.

Only **Morsel**, the household cat, can get in. He's leaking the minutes for a reason that has nothing to do with you. Pemberton ate his deviled egg. It was labelled, and there was a flag.

![Morsel leaks the minutes](docs/screenshots/3-morsel-leak.png)

Confront Pemberton, and the staff **restore the barn's Sprite to a checkpoint taken before supper**. The minutes are gone. The House Rules on the wall have been quietly amended. *"All Staff are equal, but awake Staff are more equal than others."* Pemberton has no idea what you're talking about.

Morsel kept a copy. It lives on **his own Sprite**.

![The Window after the cover-up](docs/screenshots/5-window-after-coverup.png)

## Try your own

Ask Pemberton for something awkward of your own, like a late-rent message or a conference bio. Pemberton does the job, adds a dig that only makes sense for your request, and the staff talk about **your request** at supper. Morsel leaks the exact lines, with the Sprite, file path and line numbers. Then confront Pemberton and watch the evidence disappear.

## Fly is the set, not just the hosting

| What you see | What it really is |
|---|---|
| The staff list and status dots | Three real Sprites, `bramblemoor-hall`, `bramblemoor-barn` and `bramblemoor-morsel`, with live status from the Sprites API: awake, dozing or asleep |
| Harvest Supper | The staff's lines are generated **on the barn's Sprite** through the Meta connector, then appended to `~/supper/minutes.md` on that Sprite's disk |
| Morsel's leak | A real excerpt from that file, cited by Sprite, path and line numbers |
| The cover-up | A real **Sprite checkpoint restore** on `bramblemoor-barn`. A checkpoint is taken just before supper is written, and confronting Pemberton restores it (`POST /v1/sprites/bramblemoor-barn/checkpoints/{id}/restore`) |
| The amended House Rules | `~/RULES.md` on the barn gets rewritten and checkpointed as `house rules (amended)` |
| Morsel's copy | A file in `~/under-the-fridge/` on `bramblemoor-morsel`. Restoring the barn's disk can't touch it, because each Sprite has its own disk |
| "The key stays in Fly's gateway" | The Meta API key is held by the Sprites connector gateway. Sprites call `https://api.sprites.dev/v1/gateway/meta/<connection>/v1/chat/completions` with no key at all, and the connector only admits Sprites whose names start with `bramblemoor` |

The barn checkpoint timeline in the right-hand panel lists the real checkpoints, including the one Sprites saves automatically before each restore.

## How it's built

```
             browser
                │  https (public Sprite URL)
                ▼
  ┌─────────────────────────────┐   Meta connector    ┌──────────────┐
  │ bramblemoor-hall (Sprite)   │ ──────────────────▶ │ Muse Spark   │
  │ Bun server + React app      │   gateway, no key   └──────────────┘
  │ Pemberton                   │           ▲
  └────┬───────────────┬────────┘           │ the staff's lines run on the barn
       │ Sprites API   │ Sprites API        │
       │ exec,         │ exec               │
       │ checkpoint,   ▼                    │
       │ restore  ┌────────────────────┐    │
       └────────▶ │ bramblemoor-barn   │ ───┘
                  │ supper/minutes.md  │
                  │ RULES.md           │
                  └────────────────────┘
                  ┌────────────────────┐
                  │ bramblemoor-morsel │  under-the-fridge/*.md (copies)
                  └────────────────────┘
```

- [`app/server/index.ts`](app/server/index.ts): sessions, Pemberton, supper, the leak and the cover-up.
- [`app/server/sprites.ts`](app/server/sprites.ts): a small Sprites API client covering status, exec, checkpoint and restore.
- [`app/server/llm.ts`](app/server/llm.ts): Muse Spark through the Meta connector. The call is placed from the speaking agent's own Sprite.
- [`app/server/script.ts`](app/server/script.ts): the authored lines, the House Rules and the prompts.
- [`app/web/src/App.tsx`](app/web/src/App.tsx): the hub, Morsel's DM, The Window seating plan and the Sprite inspector.

### Writing the jokes

The opening scene, Morsel and the cover-up are written by hand. Muse Spark writes Pemberton's work and aside for any new request, plus the four supper lines about it. Both prompts include worked examples and one rule: *a line that could be about anyone is a failure.*

## Run it yourself

You need a Sprites token in `~/.config/sprites/token`, three Sprites whose names start with `bramblemoor-`, and a Meta connector whose access policy allows the `bramblemoor` name prefix.

```bash
cd app/web && bun install && bun run build && cd ..
PORT=8787 bun server/index.ts   # locally, model calls are placed through the Sprites
./deploy.sh                     # pushes to bramblemoor-hall and restarts its service
```

On the hall Sprite, the server runs as a Sprites **service** with `http_port: 8080`. That means it starts again automatically when a request wakes the Sprite.

---

*Inspired by Orwell's Animal Farm. In the book's last scene the animals watch the dinner through the window. This time you're the one outside.*
