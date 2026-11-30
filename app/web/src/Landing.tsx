import { useState } from "react";
import { AMENDMENTS, BellMark, Logo, Portrait, RULES, SPRITES, STAFF } from "./brand";

const REPO = "https://github.com/emmaGH1/bramblemoor";
const FILM = "/film/bramblemoor.mp4";

function go(path: string) {
  history.pushState({}, "", path);
  dispatchEvent(new PopStateEvent("popstate"));
}

/** A hand-drawn underline, like a pen stroke under a word. */
function Swash({ color = "#E0573A", className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 300 24" preserveAspectRatio="none" className={`absolute left-0 right-0 -bottom-2 w-full h-[0.32em] ${className}`} aria-hidden>
      <path d="M4 15 C 60 5, 120 4, 170 9 S 260 18, 296 7" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

function Mark({ children, color }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative z-[1] serif-italic">{children}</span>
      <Swash color={color} />
    </span>
  );
}

/** A wobbly edge between two coloured bands. */
function Wave({ from, to, flip = false }: { from: string; to: string; flip?: boolean }) {
  return (
    <div style={{ background: from }} className="leading-[0]">
      <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className={`w-full h-[28px] sm:h-[44px] block ${flip ? "-scale-x-100" : ""}`} aria-hidden>
        <path d="M0 30 C 120 12, 220 44, 360 28 S 600 8, 760 26 S 1010 46, 1160 24 S 1360 10, 1440 22 L1440 49 L0 49 Z" fill={to} />
        <path d="M0 30 C 120 12, 220 44, 360 28 S 600 8, 760 26 S 1010 46, 1160 24 S 1360 10, 1440 22" fill="none" stroke="#1F1D2B" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function Kicker({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`font-mono text-[11.5px] tracking-[0.18em] uppercase ${className}`}>{children}</div>;
}

function RingButton({ label = "Ring for staff", big = false }: { label?: string; big?: boolean }) {
  return (
    <button
      onClick={() => go("/house")}
      className={`btn bg-cranberry text-white font-semibold inline-flex items-center gap-2.5 ${big ? "h-14 pl-6 pr-5 text-[17px]" : "h-11 px-5 text-[15px]"}`}
    >
      {label} <span aria-hidden>→</span>
    </button>
  );
}

function Nav() {
  return (
    <nav className="flex items-center justify-between gap-4">
      <a href="/" className="shrink-0">
        <Logo />
      </a>
      <div className="hidden md:flex items-center gap-7 text-[15px] font-medium text-ink-2">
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
      <div className="hidden sm:block">
        <RingButton />
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="paper">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-6">
        <Nav />
      </div>
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid lg:grid-cols-[0.9fr_1.1fr] gap-6 lg:gap-4 items-center pt-10 lg:pt-6 pb-10">
        <div className="order-2 lg:order-1">
          <Kicker className="text-brass">A household of agents · on Fly Sprites</Kicker>
          <h1 className="font-serif font-medium text-[50px] sm:text-[72px] lg:text-[84px] leading-[0.98] tracking-[-0.025em] mt-5">
            Your staff will <Mark>see to it.</Mark>
          </h1>
          <p className="text-[18px] sm:text-[19.5px] leading-relaxed text-ink-2 mt-7 max-w-[540px]">
            Ring, and the butler does your errand, properly. Then the staff go below stairs for supper and talk about you. The
            cat has the minutes.
          </p>
          <div className="flex flex-wrap items-center gap-3.5 mt-9">
            <RingButton big />
            <button onClick={() => go("/evening")} className="btn h-14 px-6 bg-card text-[16px] font-semibold">
              Read a recorded evening
            </button>
          </div>
          <a href="#film" className="mt-6 inline-flex items-center gap-2.5 text-[15px] font-medium text-ink-2 hover:text-ink">
            <span className="w-8 h-8 rounded-full border-2 border-ink grid place-items-center">
              <span className="w-0 h-0 border-y-[5px] border-y-transparent border-l-[8px] border-l-ink ml-0.5" />
            </span>
            Watch the two-minute film
          </a>
        </div>
        <div className="order-1 lg:order-2 -mx-3 sm:mx-0">
          <img src="/art/hero.webp" alt="A cut-away house: an empty study upstairs, the animal staff at supper below stairs, and the cat on the stairs with a paper" className="w-full h-auto select-none" draggable={false} />
        </div>
      </div>
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pb-14 flex flex-wrap gap-3">
        {[
          ["3", "Fly Sprites, one household"],
          ["1", "Meta connector (Muse Spark)"],
          ["2", "disks checked after a restore"],
        ].map(([n, t]) => (
          <div key={t} className="sketch-soft bg-card px-4 py-2 inline-flex items-center gap-2.5 text-[14.5px]">
            <span className="font-serif font-semibold text-[20px] text-cranberry leading-none">{n}</span>
            {t}
          </div>
        ))}
      </div>
    </section>
  );
}

function UpDown() {
  return (
    <section className="bg-peri-soft">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <h2 className="font-serif font-medium text-[40px] sm:text-[60px] leading-[1.02] tracking-[-0.02em] text-center max-w-[900px] mx-auto">
          What you ask upstairs is <Mark color="#8E9DF0">discussed</Mark> downstairs.
        </h2>
        <div className="grid md:grid-cols-2 gap-7 mt-14 items-start">
          <div className="sketch bg-card p-6 sm:p-8 md:-rotate-[0.6deg]">
            <Kicker className="text-muted">Upstairs · the study</Kicker>
            <div className="mt-6 space-y-4 text-[15.5px]">
              <div className="flex justify-end">
                <div className="sketch-soft bg-paper-2 px-4 py-2.5 max-w-[85%]">Write an email thanking my team. Make it sound like it came from me.</div>
              </div>
              <div className="flex gap-3">
                <Portrait id="pemberton" size={44} />
                <div className="pt-1 leading-relaxed">Draft's ready. I left the signature blank so you can honestly say we both worked on it.</div>
              </div>
              <div className="flex justify-end">
                <div className="sketch-soft bg-paper-2 px-4 py-2.5">Was that a dig?</div>
              </div>
              <div className="flex gap-3">
                <Portrait id="pemberton" size={44} />
                <div className="pt-1 leading-relaxed">Sorry. I can sign it too. I misunderstood how personal you wanted this to be.</div>
              </div>
            </div>
          </div>
          <div className="sketch baize text-paper p-6 sm:p-8 relative md:rotate-[0.7deg] md:mt-10">
            <Kicker className="text-mustard">Downstairs · supper</Kicker>
            <div className="font-mono text-[11px] text-paper/60 mt-1">{SPRITES.downstairs}:~/supper/minutes.md</div>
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
                    <span className="text-paper/45 w-5 text-right">{17 + i}</span>
                    <span className="text-paper/70 w-[86px] shrink-0">{who}:</span>
                    {leaked[i] ? (
                      <span className="bg-mustard text-ink px-1.5 py-0.5 rounded-sm">{leaked[i]}</span>
                    ) : (
                      <span className="h-3 rounded-sm bg-ink/70" style={{ width: `${w}%` }} />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-7 flex items-center gap-3">
              <Portrait id="morsel" size={44} />
              <div className="text-[15px] text-paper/90">
                "The yellow bits. You're welcome." <span className="text-paper/55">· Morsel</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: "I",
    art: "/art/bellpull.webp",
    who: "pemberton" as const,
    title: "You ring",
    body: "Ask Pemberton for anything. He does it properly, then adds one remark you'll be thinking about later.",
    real: "chat runs on bramblemoor-upstairs through the Meta connector",
  },
  {
    n: "II",
    art: "/art/supper.webp",
    who: "ledger" as const,
    title: "Supper is served",
    body: "Below stairs, the staff discuss your exact request. You can see who's talking through the keyhole. You can't read a word.",
    real: "lines written to bramblemoor-downstairs:~/supper/minutes.md",
  },
  {
    n: "III",
    art: "/art/catflap.webp",
    who: "morsel" as const,
    title: "The cat talks",
    body: "Morsel slides you the minutes, with line numbers. Not out of loyalty. Pemberton ate his egg, and it was labelled.",
    real: "a real excerpt from a real file, cited by Sprite, path and line",
  },
  {
    n: "IV",
    art: "/art/watch.webp",
    who: "pemberton" as const,
    title: "The cover-up",
    body: "Confront Pemberton and the staff restore the downstairs Sprite to before supper. The minutes are gone. The House Rules have changed. Morsel kept a copy.",
    real: "POST /v1/sprites/bramblemoor-downstairs/checkpoints/{id}/restore",
  },
];

function Evening() {
  return (
    <section id="evening" className="paper">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <div className="text-center">
          <Kicker className="text-brass">An evening at Bramblemoor</Kicker>
          <h2 className="font-serif font-medium text-[42px] sm:text-[62px] leading-[1.02] tracking-[-0.02em] mt-3">
            Four <Mark color="#E7B43C">courses.</Mark>
          </h2>
          <p className="text-ink-2 max-w-[520px] mx-auto text-[16.5px] leading-relaxed mt-5">
            Every course is a real thing happening on a real machine. The joke is the interface; the Sprites are the set.
          </p>
        </div>
        <div className="mt-16 space-y-16 sm:space-y-6">
          {STEPS.map((s, i) => (
            <div key={s.n} className={`grid md:grid-cols-2 gap-6 md:gap-14 items-center ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <img src={s.art} alt="" className={`w-full ${i === 1 ? "max-w-[560px]" : "max-w-[400px]"} mx-auto select-none`} draggable={false} />
              <div className={i % 2 ? "md:text-right md:items-end flex flex-col" : ""}>
                <div className={`flex items-center gap-3 ${i % 2 ? "md:flex-row-reverse" : ""}`}>
                  <span className="w-12 h-12 rounded-full border-2 border-ink bg-mustard grid place-items-center font-serif font-semibold text-[19px]">
                    {s.n}
                  </span>
                  <Portrait id={s.who} size={48} />
                </div>
                <div className="font-serif font-medium text-[34px] sm:text-[42px] leading-tight mt-5">{s.title}</div>
                <p className="text-[17px] text-ink-2 leading-relaxed mt-3 max-w-[460px]">{s.body}</p>
                <div className="mt-5 inline-block sketch-soft bg-card px-3 py-2 font-mono text-[11.5px] text-ink-2 max-w-[460px] text-left">
                  <span className="text-cranberry">on Fly:</span> {s.real}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Staff() {
  return (
    <section id="staff" className="bg-[#f6e6b8]">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="text-center">
          <Kicker className="text-brass">The staff</Kicker>
          <h2 className="font-serif font-medium text-[42px] sm:text-[60px] leading-[1.02] tracking-[-0.02em] mt-3">
            All Staff are <Mark>equal.</Mark>
          </h2>
          <p className="text-ink-2 text-[16.5px] mt-5">Five staff and a cat, sharing three Sprites. Some are more awake than others.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-10 mt-14">
          {STAFF.map((s, i) => (
            <div key={s.id} className={`text-center ${i % 2 ? "rotate-[1.2deg]" : "-rotate-[1.4deg]"}`}>
              <Portrait id={s.id} size={170} oval={false} frame="gilt" className="mx-auto w-full! max-w-[180px] aspect-square h-auto!" />
              <div className="font-serif font-semibold text-[23px] leading-none mt-5">{s.name}</div>
              <div className="text-[13px] font-medium text-brass mt-1.5">
                {s.role} · {s.post}
              </div>
              <p className="text-[13.5px] text-ink-2 leading-snug mt-2 px-1">{s.line}</p>
              <div className="font-mono text-[10px] text-muted mt-2">{s.sprite}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Rules() {
  const [after, setAfter] = useState(false);
  return (
    <section id="rules" className="baize text-paper">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-24 grid lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-14 items-center">
        <div>
          <Kicker className="text-mustard">Painted on the wall below stairs</Kicker>
          <h2 className="font-serif font-medium text-[42px] sm:text-[60px] leading-[1.02] tracking-[-0.02em] mt-3">The House Rules</h2>
          <p className="text-paper/80 text-[17px] leading-relaxed mt-5 max-w-[440px]">
            Seven rules, agreed by all Staff. After every cover-up they are repainted overnight. Nobody remembers them being any
            different.
          </p>
          <div className="mt-8 inline-flex rounded-full bg-ink/30 p-1 border-2 border-ink">
            <button onClick={() => setAfter(false)} className={`h-10 px-4 rounded-full text-[14.5px] font-semibold ${!after ? "bg-paper text-ink" : "text-paper/75"}`}>
              Before supper
            </button>
            <button onClick={() => setAfter(true)} className={`h-10 px-4 rounded-full text-[14.5px] font-semibold ${after ? "bg-mustard text-ink" : "text-paper/75"}`}>
              After the cover-up
            </button>
          </div>
          <img src="/art/rules-board.webp" alt="" className="hidden lg:block w-[300px] mt-8 rounded-[14px_5px_12px_4px/5px_12px_4px_14px] border-2 border-ink select-none" draggable={false} />
        </div>
        <div className="sketch bg-card text-ink p-7 sm:p-10 rotate-[-0.5deg]">
          <div className="text-center font-serif font-semibold text-[30px]">The House Rules</div>
          <svg viewBox="0 0 120 10" className="w-24 h-3 mx-auto my-3" aria-hidden>
            <path d="M2 6 C 30 1, 60 9, 118 4" stroke="#1F1D2B" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
          <ol className="space-y-2.5 font-serif text-[21px] sm:text-[23px] leading-snug">
            {RULES.map((r, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-muted w-6 shrink-0">{i + 1}.</span>
                <span>
                  {after && AMENDMENTS[i] ? r.replace(/\.$/, "") : r}
                  {after && AMENDMENTS[i] && (
                    <span className="serif-italic text-cranberry fade-in">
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
      d: "Ask for anything and Muse Spark, through the Meta Sprites connector, writes Pemberton's reply and the supper about it. (The opening thank-you scene is written by hand.) The API key lives in Fly's gateway; no Sprite holds it, and only Sprites named bramblemoor-* may call it.",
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
    <section id="fly" className="paper">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-[0.8fr_1.2fr] gap-12">
        <div>
          <Kicker className="text-brass">On Fly.io</Kicker>
          <h2 className="font-serif font-medium text-[42px] sm:text-[58px] leading-[1.02] tracking-[-0.02em] mt-3">
            The Sprites are <Mark color="#8E9DF0">the set.</Mark>
          </h2>
          <p className="text-ink-2 text-[17px] leading-relaxed mt-5">The opening scene is written; your own errands are generated live. Every supper is written to a real disk. Check the receipts.</p>
          <img src="/art/minutes.webp" alt="" className="w-[260px] mt-6 select-none" draggable={false} />
          <div className="mt-4 sketch bg-card p-5 font-mono text-[12px] leading-[1.9] text-ink-2">
            <div className="text-muted">// what one cover-up does</div>
            <div>
              <span className="text-baize font-semibold">POST</span> /v1/sprites/{SPRITES.downstairs}/checkpoint
            </div>
            <div className="text-muted pl-4">→ v3 "before supper"</div>
            <div>
              <span className="text-baize font-semibold">POST</span> /v1/sprites/{SPRITES.downstairs}/exec
            </div>
            <div className="text-muted pl-4">→ append minutes.md, lines 16–19</div>
            <div>
              <span className="text-cranberry font-semibold">POST</span> …/checkpoints/v3/restore
            </div>
            <div className="text-muted pl-4">→ the minutes are gone</div>
            <div>
              <span className="text-baize font-semibold">POST</span> /v1/sprites/{SPRITES.catflap}/exec
            </div>
            <div className="text-muted pl-4">→ under-the-fridge/minutes.md survives</div>
          </div>
        </div>
        <div className="space-y-4">
          {rows.map((r, i) => (
            <div key={r.t} className={`sketch-soft bg-card p-5 sm:p-6 grid sm:grid-cols-[200px_1fr] gap-2 sm:gap-6 ${i % 2 ? "sm:ml-6" : ""}`}>
              <div className="font-serif font-semibold text-[22px] leading-tight">{r.t}</div>
              <p className="text-[15.5px] text-ink-2 leading-relaxed">{r.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Film() {
  return (
    <section id="film" className="bg-peri-soft">
      <div className="max-w-[1080px] mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="text-center">
          <Kicker className="text-ink-2">The film</Kicker>
          <h2 className="font-serif font-medium text-[42px] sm:text-[56px] leading-[1.02] tracking-[-0.02em] mt-3">
            Two minutes <Mark color="#E7B43C">below stairs.</Mark>
          </h2>
        </div>
        <div className="sketch overflow-hidden mt-12 bg-ink">
          <video src={FILM} controls preload="metadata" poster="/art/film-poster.jpg" className="w-full block aspect-video" />
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="bg-cranberry-soft">
      <div className="max-w-[1080px] mx-auto px-5 sm:px-8 py-16 sm:py-24 grid md:grid-cols-[0.9fr_1.1fr] gap-8 items-center">
        <img src="/art/egg.webp" alt="A deviled egg with a little flag, one bite missing" className="w-full max-w-[380px] mx-auto select-none" draggable={false} />
        <div className="text-center md:text-left">
          <Kicker className="text-cranberry">It was labelled. There was a flag.</Kicker>
          <h2 className="font-serif font-medium text-[50px] sm:text-[80px] leading-[0.98] tracking-[-0.025em] mt-4">
            Ring for <Mark color="#E0573A">staff.</Mark>
          </h2>
          <p className="text-ink-2 text-[18px] mt-5">They'll see to it. Then they'll see to you.</p>
          <div className="mt-8">
            <RingButton big label="Enter the house" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-ink text-paper/70">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row gap-6 justify-between text-[14px]">
        <div>
          <span className="inline-flex items-center gap-2">
            <BellMark className="w-9 h-9 rounded-full bg-paper" />
            <span className="font-serif font-semibold text-[24px] text-paper">Bramblemoor</span>
          </span>
          <div className="mt-3">Built for Fly.io Hacksgiving 2026.</div>
        </div>
        <div className="sm:text-right leading-relaxed">
          <a href={REPO} className="text-paper hover:underline">
            Code on GitHub
          </a>{" "}
          ·{" "}
          <a href="/evening" className="text-paper hover:underline">
            A recorded evening
          </a>{" "}
          ·{" "}
          <a href={FILM} className="text-paper hover:underline">
            The film
          </a>
          <div className="mt-2 max-w-[460px]">Illustrations generated and art-directed for Bramblemoor. Inspired by Orwell's <i>Animal Farm</i>; no characters borrowed.</div>
        </div>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <div className="paper min-h-full">
      <Hero />
      <Wave from="#F3EAD7" to="#D9DDF6" />
      <UpDown />
      <Wave from="#D9DDF6" to="#F3EAD7" flip />
      <Evening />
      <Wave from="#F3EAD7" to="#F6E6B8" />
      <Staff />
      <Wave from="#F6E6B8" to="#2F6B4F" flip />
      <Rules />
      <Wave from="#2F6B4F" to="#F3EAD7" />
      <OnFly />
      <Wave from="#F3EAD7" to="#D9DDF6" flip />
      <Film />
      <Wave from="#D9DDF6" to="#F8DCCF" />
      <Closing />
      <Footer />
    </div>
  );
}
