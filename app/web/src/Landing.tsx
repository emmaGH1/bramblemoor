import { useState } from "react";
import { AMENDMENTS, Bell, BellMark, Flag, Logo, Portrait, RULES, SPRITES, STAFF } from "./brand";

const REPO = "https://github.com/emmaGH1/bellpull";
const FILM = "/film/bellpull.mp4";

function go(path: string) {
  history.pushState({}, "", path);
  dispatchEvent(new PopStateEvent("popstate"));
}

function Nav() {
  return (
    <nav className="flex items-center justify-between gap-4">
      <a href="/" className="shrink-0">
        <Logo />
      </a>
      <div className="hidden md:flex items-center gap-7 text-[14px] text-ink-2">
        <a href="#evening" className="hover:text-ink">
          An evening
        </a>
        <a href="#staff" className="hover:text-ink">
          The staff
        </a>
        <a href="#rules" className="hover:text-ink">
          House rules
        </a>
        <a href="#fly" className="hover:text-ink">
          On Fly
        </a>
        <a href={REPO} className="hover:text-ink">
          Code
        </a>
      </div>
      <button
        onClick={() => go("/house")}
        className="h-10 px-4 rounded-full border border-line-2 bg-card text-[14px] font-medium hover:border-ink inline-flex items-center gap-2"
      >
        <Bell className="w-4 h-4" /> Ring for staff
      </button>
    </nav>
  );
}

function Hero() {
  return (
    <section className="morris p-3 sm:p-6 lg:p-8">
      <div className="paper rounded-[22px] sm:rounded-[28px] shadow-[0_40px_80px_-40px_rgba(20,10,0,0.6)] overflow-hidden">
        <div className="px-5 sm:px-10 pt-5 sm:pt-7">
          <Nav />
        </div>
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 items-end px-5 sm:px-10 lg:px-14 pt-10 sm:pt-16">
          <div className="pb-10 sm:pb-16">
            <div className="font-mono text-[11.5px] tracking-[0.16em] text-muted">A HOUSEHOLD OF AGENTS · ON FLY SPRITES</div>
            <h1 className="font-serif text-[52px] sm:text-[78px] lg:text-[92px] leading-[0.95] tracking-[-0.02em] mt-5">
              Your staff will <span className="serif-italic">see to it.</span>
            </h1>
            <p className="text-[17px] sm:text-[19px] leading-relaxed text-ink-2 mt-6 max-w-[560px]">
              Bellpull gives you a butler, a housekeeper and three more agents, each living on a Fly Sprite. Ring, and they do
              the work. Then they go below stairs for supper, and talk about you.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-8">
              <button
                onClick={() => go("/house")}
                className="h-12 pl-5 pr-4 rounded-full bg-baize text-paper text-[15px] font-medium inline-flex items-center gap-3 hover:bg-baize-2 shadow-[0_10px_24px_-12px_rgba(20,40,30,0.8)]"
              >
                <Bell className="w-[18px] h-[18px]" color="#D9B56A" /> Ring for staff
                <span className="w-7 h-7 rounded-full bg-paper/10 grid place-items-center">→</span>
              </button>
              <button
                onClick={() => go("/evening")}
                className="h-12 px-5 rounded-full border border-line-2 bg-card text-[15px] inline-flex items-center gap-2 hover:border-ink"
              >
                Read a recorded evening
              </button>
              <a href="#film" className="h-12 px-4 rounded-full text-[15px] inline-flex items-center gap-2 text-ink-2 hover:text-ink">
                <span className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-ink" /> Watch the film
              </a>
            </div>
            <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 text-[13px] text-muted">
              <span className="font-mono text-[11px] tracking-[0.14em] w-full sm:w-auto">BELOW STAIRS, ALL REAL</span>
              {["3 Fly Sprites", "Meta connector", "real checkpoint restores"].map((t) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brass" />
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="relative self-end flex justify-center lg:justify-end">
            <div className="gilt rounded-[4px] mb-10 lg:mb-14 rotate-[1.2deg] w-[280px] sm:w-[340px] lg:w-[380px]">
              <img
                src="/art/morsel-hero.jpg"
                alt="Morsel, the house cat"
                className="block w-full aspect-[3/4] object-cover rounded-[2px] select-none bg-[#3d4a3a]"
                draggable={false}
              />
            </div>
            <div className="absolute left-0 lg:-left-10 bottom-4 lg:bottom-8 bg-card border border-line px-4 py-3 shadow-[0_12px_30px_-18px_rgba(40,25,5,0.6)] max-w-[230px]">
              <div className="font-serif text-[19px] leading-none">Morsel</div>
              <div className="text-[12px] text-ink-2 mt-1 leading-snug">House cat. Oil on canvas. Allegiance undeclared.</div>
              <div className="font-mono text-[10px] text-muted mt-2">{SPRITES.catflap}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function UpDown() {
  return (
    <section className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <h2 className="font-serif text-[40px] sm:text-[58px] leading-[1.02] tracking-[-0.015em] text-center max-w-[860px] mx-auto">
        What you ask upstairs is <span className="serif-italic">discussed</span> downstairs.
      </h2>
      <div className="grid md:grid-cols-2 gap-5 mt-14">
        <div className="rounded-[22px] bg-card border border-line p-6 sm:p-8">
          <div className="font-mono text-[11px] tracking-[0.16em] text-muted">UPSTAIRS · THE STUDY</div>
          <div className="mt-6 space-y-4 text-[15px]">
            <div className="flex justify-end">
              <div className="bg-paper-2 rounded-2xl rounded-br-md px-4 py-2.5 max-w-[85%]">
                Write an email thanking my team. Make it sound like it came from me.
              </div>
            </div>
            <div className="flex gap-3">
              <Portrait id="pemberton" size={34} />
              <div className="pt-1 leading-relaxed">
                Draft's ready. I left the signature blank so you can honestly say we both worked on it.
              </div>
            </div>
            <div className="flex justify-end">
              <div className="bg-paper-2 rounded-2xl rounded-br-md px-4 py-2.5">Was that a dig?</div>
            </div>
            <div className="flex gap-3">
              <Portrait id="pemberton" size={34} />
              <div className="pt-1 leading-relaxed">Sorry. I can sign it too. I misunderstood how personal you wanted this to be.</div>
            </div>
          </div>
        </div>
        <div className="rounded-[22px] baize text-paper p-6 sm:p-8 relative overflow-hidden">
          <div className="font-mono text-[11px] tracking-[0.16em] text-brass-2">DOWNSTAIRS · HARVEST SUPPER</div>
          <div className="font-mono text-[11px] text-paper/50 mt-1">{SPRITES.downstairs}:~/supper/minutes.md</div>
          <div className="mt-6 space-y-3 font-mono text-[13.5px]">
            {[
              ["pemberton", 66],
              ["ledger", 0],
              ["pemberton", 0],
              ["ledger", 0],
              ["sprout", 40],
              ["tally", 70],
            ].map(([who, w], i) => {
              const leaked: Record<number, string> = {
                1: "Did they supply any?",
                2: "“Make it shorter.”",
                3: "Those were also their wedding vows. I have the recording.",
              };
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-paper/40 w-5 text-right">{17 + i}</span>
                  <span className="text-paper/60 w-[86px] shrink-0">{who}:</span>
                  {leaked[i] ? (
                    <span className="bg-cranberry/25 text-paper px-1.5 py-0.5 rounded-sm">{leaked[i]}</span>
                  ) : (
                    <span className="h-3 rounded-sm bg-paper/15" style={{ width: `${w}%` }} />
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-7 flex items-center gap-3">
            <Portrait id="morsel" size={34} />
            <div className="text-[14px] text-paper/85">
              "Bottom left. That is my flag." <span className="text-paper/45">— Morsel</span>
            </div>
          </div>
          <Flag className="absolute right-6 bottom-6 opacity-90" />
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: "I",
    who: "pemberton" as const,
    title: "You ring",
    body: "Ask Pemberton for anything. He does it properly, then adds one remark you'll be thinking about later.",
    real: "chat runs on bellpull-upstairs through the Meta connector",
  },
  {
    n: "II",
    who: "ledger" as const,
    title: "Supper is served",
    body: "Below stairs, the staff discuss your exact request. You can see who's talking through the keyhole. You can't read a word.",
    real: "lines written to bellpull-downstairs:~/supper/minutes.md",
  },
  {
    n: "III",
    who: "morsel" as const,
    title: "The cat talks",
    body: "Morsel slides you the minutes, with line numbers. Not out of loyalty. Pemberton ate his egg, and it was labelled.",
    real: "a real excerpt from a real file, cited by Sprite, path and line",
  },
  {
    n: "IV",
    who: "pemberton" as const,
    title: "The cover-up",
    body: "Confront Pemberton and the staff restore the downstairs Sprite to before supper. The minutes are gone. The House Rules have changed. Morsel kept a copy.",
    real: "POST /v1/sprites/bellpull-downstairs/checkpoints/{id}/restore",
  },
];

function Evening() {
  return (
    <section id="evening" className="bg-card border-y border-line">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="font-mono text-[11px] tracking-[0.16em] text-muted">AN EVENING AT BELLPULL</div>
            <h2 className="font-serif text-[40px] sm:text-[56px] leading-[1.02] tracking-[-0.015em] mt-3">Four courses.</h2>
          </div>
          <p className="text-ink-2 max-w-[420px] text-[15.5px] leading-relaxed">
            Every step is a real thing happening on a real machine. The joke is the interface; the Sprites are the set.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-[20px] border border-line bg-paper/60 p-5 flex flex-col">
              <div className="flex items-center justify-between">
                <span className="font-serif text-[30px] text-brass">{s.n}</span>
                <Portrait id={s.who} size={40} />
              </div>
              <div className="font-serif text-[27px] leading-tight mt-5">{s.title}</div>
              <p className="text-[14.5px] text-ink-2 leading-relaxed mt-2 flex-1">{s.body}</p>
              <div className="font-mono text-[10.5px] text-muted mt-5 pt-4 border-t border-line leading-relaxed">{s.real}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Staff() {
  return (
    <section id="staff" className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <div className="text-center">
        <div className="font-mono text-[11px] tracking-[0.16em] text-muted">THE STAFF</div>
        <h2 className="font-serif text-[40px] sm:text-[56px] leading-[1.02] tracking-[-0.015em] mt-3">
          Hung in the <span className="serif-italic">servants' hall.</span>
        </h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-10 mt-14">
        {STAFF.map((s) => (
          <div key={s.id} className="text-center">
            <Portrait id={s.id} size={150} oval={false} frame="gilt" className="mx-auto w-full! max-w-[170px] aspect-[4/5] h-auto!" />
            <div className="font-serif text-[24px] leading-none mt-4">{s.name}</div>
            <div className="text-[12.5px] text-muted mt-1">
              {s.role} · {s.post}
            </div>
            <p className="text-[13px] text-ink-2 leading-snug mt-2 px-1">{s.line}</p>
            <div className="font-mono text-[10px] text-faint mt-2">{s.sprite}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Rules() {
  const [after, setAfter] = useState(false);
  return (
    <section id="rules" className="baize text-paper">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-[0.9fr_1.1fr] gap-12 items-center">
        <div>
          <div className="font-mono text-[11px] tracking-[0.16em] text-brass-2">PAINTED ON THE WALL BELOW STAIRS</div>
          <h2 className="font-serif text-[40px] sm:text-[58px] leading-[1.02] tracking-[-0.015em] mt-3">The House Rules</h2>
          <p className="text-paper/75 text-[16px] leading-relaxed mt-5 max-w-[440px]">
            Seven rules, agreed by all Staff. After every cover-up they are repainted overnight. Nobody remembers them being any
            different.
          </p>
          <div className="mt-8 inline-flex rounded-full bg-baize-2 p-1 border border-paper/10">
            <button
              onClick={() => setAfter(false)}
              className={`h-10 px-4 rounded-full text-[14px] ${!after ? "bg-paper text-ink" : "text-paper/70"}`}
            >
              Before supper
            </button>
            <button
              onClick={() => setAfter(true)}
              className={`h-10 px-4 rounded-full text-[14px] ${after ? "bg-paper text-ink" : "text-paper/70"}`}
            >
              After the cover-up
            </button>
          </div>
        </div>
        <div className="paper text-ink rounded-[6px] p-7 sm:p-10 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] border-[10px] border-[#6b4a22]/80">
          <div className="text-center font-serif text-[30px]">The House Rules</div>
          <div className="w-16 h-px bg-ink/30 mx-auto my-4" />
          <ol className="space-y-2.5 font-serif text-[21px] sm:text-[23px] leading-snug">
            {RULES.map((r, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-muted w-6 shrink-0">{i + 1}.</span>
                <span>
                  {after && AMENDMENTS[i] ? r.replace(/\.$/, "") : r}
                  {after && AMENDMENTS[i] && (
                    <span className="serif-italic text-oxblood fade-in">
                      {" "}
                      {AMENDMENTS[i]}.
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function OnFly() {
  const rows = [
    {
      t: "Three Sprites, one household",
      d: `${SPRITES.upstairs} runs the house and Pemberton. ${SPRITES.downstairs} holds supper and the House Rules. ${SPRITES.catflap} is Morsel's. The status lights in the app are read live from the Sprites API: awake, dozing or asleep.`,
    },
    {
      t: "The staff speak through a connector",
      d: "Ask for anything and Muse Spark, through the Meta Sprites connector, writes Pemberton's reply and the supper about it. (The opening thank-you scene is written by hand.) The API key lives in Fly's gateway; no Sprite holds it, and only Sprites named bellpull-* may call it.",
    },
    {
      t: "Supper is a file on a disk",
      d: "The minutes are appended to ~/supper/minutes.md on the downstairs Sprite. Morsel's leaks quote that file by line number.",
    },
    {
      t: "The cover-up is a checkpoint restore",
      d: "A checkpoint is taken just before each supper. Confronting Pemberton restores it, then repaints RULES.md and checkpoints that too. Morsel's copy survives because his Sprite has its own disk.",
    },
    {
      t: "Both disks, read after the cover-up",
      d: "After a restore, the app greps both Sprites for the leaked sentence: gone from downstairs, still at a numbered line in Morsel's copy. Every call, with timings, is on your Receipts.",
    },
  ];
  return (
    <section id="fly" className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-[0.8fr_1.2fr] gap-12">
      <div>
        <div className="font-mono text-[11px] tracking-[0.16em] text-muted">ON FLY.IO</div>
        <h2 className="font-serif text-[40px] sm:text-[56px] leading-[1.02] tracking-[-0.015em] mt-3">
          The Sprites are <span className="serif-italic">the set.</span>
        </h2>
        <p className="text-ink-2 text-[16px] leading-relaxed mt-5">Nothing below stairs is staged. Ring once, then check the receipts.</p>
        <div className="mt-8 rounded-[18px] border border-line bg-card p-5 font-mono text-[12px] leading-[1.9] text-ink-2">
          <div className="text-muted">// what one cover-up does</div>
          <div>
            <span className="text-baize">POST</span> /v1/sprites/{SPRITES.downstairs}/checkpoint
          </div>
          <div className="text-muted pl-4">→ v3 "before supper"</div>
          <div>
            <span className="text-baize">POST</span> /v1/sprites/{SPRITES.downstairs}/exec
          </div>
          <div className="text-muted pl-4">→ append minutes.md, lines 16–19</div>
          <div>
            <span className="text-oxblood">POST</span> …/checkpoints/v3/restore
          </div>
          <div className="text-muted pl-4">→ the minutes are gone</div>
          <div>
            <span className="text-baize">POST</span> /v1/sprites/{SPRITES.catflap}/exec
          </div>
          <div className="text-muted pl-4">→ under-the-fridge/minutes.md survives</div>
        </div>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <div key={r.t} className="py-6 grid sm:grid-cols-[220px_1fr] gap-2 sm:gap-8">
            <div className="font-serif text-[24px] leading-tight">{r.t}</div>
            <p className="text-[15px] text-ink-2 leading-relaxed">{r.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Film() {
  return (
    <section id="film" className="bg-card border-y border-line">
      <div className="max-w-[1080px] mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="text-center">
          <div className="font-mono text-[11px] tracking-[0.16em] text-muted">THE FILM</div>
          <h2 className="font-serif text-[40px] sm:text-[52px] leading-[1.02] tracking-[-0.015em] mt-3">
            Two minutes <span className="serif-italic">below stairs.</span>
          </h2>
        </div>
        <div className="gilt rounded-[6px] mt-10">
          <video src={FILM} controls preload="metadata" poster="/art/film-poster.jpg" className="w-full block rounded-[3px] bg-ink aspect-video" />
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="morris p-3 sm:p-6 lg:p-8">
      <div className="baize rounded-[22px] sm:rounded-[28px] text-paper text-center px-6 py-20 sm:py-28">
        <BellMark className="w-14 h-14 mx-auto sway" />
        <h2 className="font-serif text-[48px] sm:text-[80px] leading-[0.98] tracking-[-0.02em] mt-6">
          Ring for <span className="serif-italic">staff.</span>
        </h2>
        <p className="text-paper/70 text-[16.5px] mt-4">They'll see to it. Then they'll see to you.</p>
        <button
          onClick={() => go("/house")}
          className="mt-9 h-12 px-6 rounded-full bg-paper text-ink text-[15px] font-medium inline-flex items-center gap-2.5 hover:bg-card"
        >
          <Bell className="w-[18px] h-[18px]" /> Enter the house
        </button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="max-w-[1180px] mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row gap-6 justify-between text-[13px] text-muted">
      <div>
        <Logo size="text-[22px]" />
        <div className="mt-3">Built for Fly.io Hacksgiving 2026.</div>
      </div>
      <div className="sm:text-right leading-relaxed">
        <a href={REPO} className="text-ink-2 hover:text-ink">
          Code on GitHub
        </a>{" "}
        ·{" "}
        <a href={FILM} className="text-ink-2 hover:text-ink">
          The film
        </a>
        <div className="mt-2 max-w-[460px]">
          Wallpaper: William Morris, <i>Strawberry Thief</i> (1883), Cleveland Museum of Art, CC0. Inspired by Orwell's <i>Animal Farm</i>; no
          characters borrowed.
        </div>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <div className="paper min-h-full">
      <Hero />
      <UpDown />
      <Evening />
      <Staff />
      <Rules />
      <OnFly />
      <Film />
      <Closing />
      <Footer />
    </div>
  );
}
