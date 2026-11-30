import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Flag, Logo, NAME, Portrait, RuleText, SPRITES, STAFF, type StaffId } from "./brand";

// ---------------- types ----------------

type Line = { who: string; text: string };
type Excerpt = { sprite: string; path: string; start: number; end: number; lines: Line[]; flag?: boolean; note?: string };
type Msg = {
  id: string;
  from: "you" | "pem" | "morsel" | "system";
  kind: "text" | "email" | "excerpt" | "event" | "proof";
  proof?: { quote: string; downstairs: { sprite: string; path: string; line: number | null }; catflap: { sprite: string; path: string; line: number | null }; at: number };
  text?: string;
  email?: { subject: string; body: string };
  excerpt?: Excerpt;
  ts: number;
};
type State = {
  pem: Msg[];
  morsel: Msg[];
  unreadMorsel: number;
  windowUnlocked: boolean;
  morselWhyDone: boolean;
  busy: { pem: boolean; supper: boolean; restore: boolean };
  canConfront: boolean;
  receiptCount: number;
  restored: boolean;
};
type Staff = {
  sprites: Record<string, string>;
  checkpoints: { id: string; create_time: string; comment?: string }[];
  connector: { provider: string; id: string; model: string };
};
type WindowData = {
  lines: { n: number; who: string; length: number; text?: string }[];
  mentions: number;
  rules: string[];
  toast?: { text: string; ts: number };
};
type Receipt = { at: string; ms: number; method: string; target: string; status: number; what: string; result?: string };
type View = "study" | "catflap" | "door";

const BELLS = [
  { room: "The Study", title: "Thank my team", body: "Write an email thanking my team. Make it sound like it came from me." },
  { room: "The Morning Room", title: "Late rent", body: "Tell my landlord the rent will be a few days late again." },
  { room: "The Library", title: "Conference bio", body: "Write a short speaker bio for me for a tech conference." },
];

// ---------------- api ----------------

async function api<T>(path: string, body?: any): Promise<T> {
  const r = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin",
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

const lamp = (s?: string) =>
  s === "running"
    ? { label: "awake", cls: "bg-brass-2 shadow-[0_0_10px_2px_rgba(217,181,106,0.7)]" }
    : s === "warm"
      ? { label: "dozing", cls: "bg-brass/60" }
      : s === "cold"
        ? { label: "asleep", cls: "bg-paper/25" }
        : { label: "…", cls: "bg-paper/15" };
const clock = (iso: string | number) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

// ---------------- small parts ----------------

function Icon({ name, className = "w-4 h-4" }: { name: string; className?: string }) {
  const p: Record<string, React.ReactNode> = {
    keyhole: (
      <>
        <circle cx="12" cy="9.5" r="3.5" />
        <path d="M10.4 12.5 9 19h6l-1.4-6.5" />
      </>
    ),
    lock: (
      <>
        <rect x="5.5" y="10.5" width="13" height="9" rx="2" />
        <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      </>
    ),
    reset: <path d="M5 12a7 7 0 1 0 2.05-4.95M5 5v4h4" />,
    receipt: (
      <>
        <path d="M6.5 3.5h11v17l-2.75-1.6-2.75 1.6-2.75-1.6-2.75 1.6z" />
        <path d="M9 8h6M9 11.5h6M9 15h3.5" />
      </>
    ),
    diamond: <path d="m12 4 8 8-8 8-8-8Z" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {p[name]}
    </svg>
  );
}

function Typing({ who, label }: { who: StaffId; label: string }) {
  return (
    <div className="flex items-center gap-3 fade-in">
      <Portrait id={who} size={34} />
      <div className="text-muted flex items-center gap-2 italic font-serif text-[18px]">
        {label}
        <span className="dot-pulse inline-flex gap-[3px] not-italic">
          <span className="w-1 h-1 rounded-full bg-muted" />
          <span className="w-1 h-1 rounded-full bg-muted" />
          <span className="w-1 h-1 rounded-full bg-muted" />
        </span>
      </div>
    </div>
  );
}

function Letter({ email }: { email: { subject: string; body: string } }) {
  const body = email.body.replace(/\n?—\s*$/, "");
  return (
    <div className="bg-card border border-line max-w-[580px] shadow-[0_18px_40px_-28px_rgba(60,40,10,0.6)]">
      <div className="px-6 pt-5 pb-4 border-b border-line flex items-center justify-between">
        <span className="font-mono text-[10.5px] tracking-[0.18em] text-muted">BELLPULL · THE STUDY</span>
        <span className="font-mono text-[10.5px] text-faint">draft</span>
      </div>
      <div className="px-6 pt-4 text-[13px] text-muted">
        Subject: <span className="text-ink font-medium">{email.subject}</span>
      </div>
      <div className="px-6 pt-3 pb-4 text-[15px] leading-[1.7] whitespace-pre-wrap text-ink-2">{body}</div>
      <div className="px-6 pb-6 flex items-end gap-2 text-[15px] text-ink-2">
        —<span className="inline-block w-36 border-b border-dashed border-ink/30 translate-y-[-3px]" />
        <span className="font-mono text-[10px] text-faint">signature</span>
      </div>
    </div>
  );
}

function ExcerptCard({ x }: { x: Excerpt }) {
  return (
    <div className="max-w-[600px] w-full">
      <div className="torn bg-card border border-line relative shadow-[0_18px_40px_-28px_rgba(60,40,10,0.6)]">
        <div className="px-4 py-2.5 border-b border-line font-mono text-[11.5px] text-muted flex flex-wrap gap-x-2 items-center bg-paper-2/60">
          <span className="text-ink-2">{x.sprite}</span>
          <span>·</span>
          <span>{x.path}</span>
          <span>·</span>
          <span>
            lines {x.start}–{x.end}
          </span>
          {x.note && <span className="ml-auto rounded-full bg-cranberry-soft text-cranberry px-2 py-[1px]">{x.note}</span>}
        </div>
        <div className="px-4 pt-3 pb-1 font-mono text-[13px] leading-[1.75]">
          {x.lines.map((l, i) => (
            <div key={i} className="flex gap-3">
              <span className="text-faint w-5 text-right shrink-0 select-none">{x.start + i}</span>
              <span>
                <span className="text-muted">{l.who}:</span> <span className="text-ink">{l.text}</span>
              </span>
            </div>
          ))}
        </div>
        {x.flag && <Flag className="ml-3 mt-1" />}
      </div>
    </div>
  );
}

function ProofCard({ p }: { p: NonNullable<Msg["proof"]> }) {
  const side = (title: string, d: { sprite: string; path: string; line: number | null }, good: boolean) => (
    <div className={`p-4 ${good ? "bg-[#eef2ea]" : "bg-cranberry-soft/60"}`}>
      <div className="font-mono text-[10px] tracking-[0.14em] text-muted">{title}</div>
      <div className="font-mono text-[12px] text-ink-2 mt-1 break-all">
        {d.sprite}:~/{d.path}
      </div>
      <div className={`font-serif text-[26px] leading-none mt-3 ${good ? "text-baize" : "text-oxblood"}`}>
        {d.line ? `line ${d.line}` : "not found"}
      </div>
      <div className="text-[12px] text-ink-2 mt-1">{d.line ? "still there" : "restored away"}</div>
    </div>
  );
  return (
    <div className="max-w-[600px] w-full border border-line bg-card shadow-[0_18px_40px_-28px_rgba(60,40,10,0.6)] fade-in">
      <div className="px-4 py-3 border-b border-line">
        <div className="font-mono text-[10.5px] tracking-[0.14em] text-muted">BOTH DISKS, READ JUST NOW · grep -n</div>
        <div className="text-[13.5px] mt-1.5 leading-snug">"{p.quote}"</div>
      </div>
      <div className="grid grid-cols-2 divide-x divide-line">
        {side("DOWNSTAIRS", p.downstairs, !!p.downstairs.line)}
        {side("THE CAT FLAP", p.catflap, !!p.catflap.line)}
      </div>
    </div>
  );
}

function Bubble({ m }: { m: Msg }) {
  if (m.kind === "proof" && m.proof)
    return (
      <div className="flex gap-3.5 fade-in">
        <div className="w-[36px] shrink-0" />
        <ProofCard p={m.proof} />
      </div>
    );
  if (m.kind === "event")
    return (
      <div className="flex justify-center fade-in">
        <div className="inline-flex items-center gap-2 rounded-full border border-oxblood/30 bg-cranberry-soft/60 px-3.5 py-1.5 font-mono text-[11.5px] text-oxblood">
          <Icon name="diamond" className="w-3 h-3" />
          {m.text}
        </div>
      </div>
    );
  if (m.from === "you")
    return (
      <div className="flex justify-end fade-in">
        <div className="max-w-[78%] rounded-[18px] rounded-br-[6px] bg-paper-2 border border-line px-4 py-2.5 text-[15px] leading-relaxed">{m.text}</div>
      </div>
    );
  const who: StaffId = m.from === "morsel" ? "morsel" : "pemberton";
  return (
    <div className="flex gap-3.5 fade-in">
      <Portrait id={who} size={36} />
      <div className="min-w-0 flex-1 pt-1">
        {m.kind === "email" && m.email ? (
          <Letter email={m.email} />
        ) : m.kind === "excerpt" && m.excerpt ? (
          <ExcerptCard x={m.excerpt} />
        ) : (
          <div className="text-[15.5px] leading-relaxed whitespace-pre-wrap text-ink max-w-[640px]">{m.text}</div>
        )}
      </div>
    </div>
  );
}

function Composer({ onSend, disabled, placeholder }: { onSend: (t: string) => void; disabled?: boolean; placeholder: string }) {
  const [t, setT] = useState("");
  const send = () => {
    if (!t.trim() || disabled) return;
    onSend(t.trim());
    setT("");
  };
  return (
    <div className="rounded-[20px] border border-line-2 bg-card shadow-[0_14px_34px_-22px_rgba(60,40,10,0.45)] focus-within:border-ink/40">
      <textarea
        value={t}
        onChange={(e) => setT(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        rows={2}
        placeholder={placeholder}
        className="w-full resize-none bg-transparent px-5 pt-4 text-[15px] outline-none placeholder:text-faint"
      />
      <div className="flex items-center justify-between px-3.5 pb-3">
        <div className="font-mono text-[10.5px] text-muted pl-1.5 hidden sm:block">meta · muse-spark-1.3 · via the Sprites gateway</div>
        <button
          onClick={send}
          disabled={disabled || !t.trim()}
          className="ml-auto h-10 pl-3.5 pr-4 rounded-full bg-baize text-paper text-[13.5px] inline-flex items-center gap-2 disabled:opacity-30 transition"
        >
          <Bell className="w-4 h-4" color="#D9B56A" /> Ring
        </button>
      </div>
    </div>
  );
}

// ---------------- the study (Pemberton) ----------------

function Study({ st, send }: { st: State; send: (t: string) => void }) {
  const end = useRef<HTMLDivElement>(null);
  const [rang, setRang] = useState<number | null>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [st.pem.length, st.busy.pem, st.busy.restore]);

  if (st.pem.length === 0)
    return (
      <div className="h-full overflow-y-auto scroll-thin">
        <div className="min-h-full flex flex-col items-center justify-center px-5 py-10">
          <Portrait id="pemberton" size={124} frame="gilt" />
          <div className="font-serif text-[48px] sm:text-[62px] leading-none mt-6">
            You <span className="serif-italic">rang?</span>
          </div>
          <p className="text-ink-2 text-[15px] mt-3 text-center max-w-md">
            Pemberton sees to your errands from <span className="font-mono text-[13px]">{SPRITES.upstairs}</span>. Pull a bell, or write your
            own.
          </p>
          <div className="w-full max-w-[680px] mt-9 rounded-[14px] bg-[#7a5428] p-[7px] shadow-[0_20px_40px_-26px_rgba(60,30,5,0.8)]">
            <div className="rounded-[9px] bg-[#8d6331] grid grid-cols-3 gap-[7px] p-[7px]">
              {BELLS.map((b, i) => (
                <button
                  key={b.title}
                  onClick={() => {
                    setRang(i);
                    setTimeout(() => send(b.body), 650);
                  }}
                  className="group rounded-[6px] bg-paper hover:bg-card px-2 sm:px-3 pt-3 pb-4 text-center transition"
                >
                  <div className={`mx-auto w-9 h-9 grid place-items-center ${rang === i ? "ring" : "group-hover:ring"}`}>
                    <Bell className="w-8 h-8" color="#9a7326" />
                  </div>
                  <div className="font-mono text-[9px] tracking-[0.14em] text-muted mt-2 uppercase">{b.room}</div>
                  <div className="font-serif text-[18px] sm:text-[21px] leading-tight mt-1">{b.title}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="w-full max-w-[680px] mt-5">
            <Composer onSend={send} disabled={st.busy.pem} placeholder="Or ask Pemberton for anything…" />
          </div>
        </div>
      </div>
    );

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto scroll-thin">
        <div className="max-w-[740px] mx-auto px-5 py-8 space-y-6">
          {st.pem.map((m) => (
            <Bubble key={m.id} m={m} />
          ))}
          {st.busy.pem && <Typing who="pemberton" label="Pemberton is seeing to it" />}
          {st.busy.restore && <Typing who="pemberton" label="Pemberton is just checking downstairs" />}
          <div ref={end} />
        </div>
      </div>
      <div className="max-w-[740px] w-full mx-auto px-5 pb-4">
        <Composer onSend={send} disabled={st.busy.pem || st.busy.restore} placeholder="Reply to Pemberton…" />
      </div>
    </div>
  );
}

// ---------------- the cat flap (Morsel) ----------------

function CatFlap({ st, why, confront, openDoor }: { st: State; why: () => void; confront: () => void; openDoor: () => void }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [st.morsel.length]);
  if (st.morsel.length === 0)
    return (
      <div className="h-full grid place-items-center px-6 text-center">
        <div>
          <Portrait id="morsel" size={110} frame="gilt" className="mx-auto" />
          <div className="font-serif text-[34px] leading-tight mt-5">Morsel is asleep on the boiler.</div>
          <p className="text-ink-2 text-[15px] mt-2">
            {st.busy.supper ? "Supper has started below stairs. One ear has moved." : "Ring for Pemberton. Morsel hears everything, eventually."}
          </p>
        </div>
      </div>
    );
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto scroll-thin">
        <div className="max-w-[740px] mx-auto px-5 py-8 space-y-5">
          {st.morsel.map((m) => (
            <Bubble key={m.id} m={m} />
          ))}
          {st.busy.supper && <Typing who="morsel" label="Morsel is under the table" />}
          <div ref={end} />
        </div>
      </div>
      <div className="max-w-[740px] w-full mx-auto px-5 pb-5 flex flex-wrap gap-2">
        {st.canConfront && (
          <button onClick={confront} className="h-11 rounded-full bg-oxblood text-paper px-5 text-[14px] font-medium">
            Confront Pemberton
          </button>
        )}
        {!st.morselWhyDone && (
          <button onClick={why} className="h-11 rounded-full border border-line-2 bg-card px-5 text-[14px]">
            Why are you telling me this?
          </button>
        )}
        <button onClick={openDoor} className="h-11 rounded-full border border-line-2 bg-card px-5 text-[14px] inline-flex items-center gap-2">
          <Icon name="keyhole" className="w-4 h-4" /> Look through the keyhole
        </button>
      </div>
    </div>
  );
}

// ---------------- behind the baize door ----------------

// Where each member of staff sits on the drawing, in % of the image.
const SEATS: Record<string, { x: number; y: number }> = {
  pemberton: { x: 36, y: 62 },
  ledger: { x: 45, y: 54 },
  tally: { x: 55, y: 54 },
  hob: { x: 64, y: 62 },
  sprout: { x: 50, y: 71 },
};
const MORSEL_HOME = { x: 90, y: 76 };
const MORSEL_TABLE = { x: 58, y: 75 };

function Downstairs({ data, st }: { data: WindowData; st: State }) {
  const [img, setImg] = useState(true);
  const recent = data.lines.slice(-5);
  const last = new Map<string, WindowData["lines"][number]>();
  for (const l of recent) last.set(l.who, l);
  const morselAt = st.busy.supper ? MORSEL_TABLE : MORSEL_HOME;
  return (
    <div className="relative w-full aspect-[3/2] rounded-[4px] overflow-hidden bg-[#efe4cf]">
      {img ? (
        <img src="/art/downstairs.jpg" alt="" onError={() => setImg(false)} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      ) : (
        <div className="absolute inset-0 paper" />
      )}
      {Object.entries(SEATS).map(([who, p]) => {
        const l = last.get(who);
        return (
          <div key={who} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            {l && (
              <div
                className={`absolute left-1/2 -translate-x-1/2 bottom-[calc(100%+10px)] w-[min(210px,22vw)] rounded-[8px] border px-2.5 py-2 shadow-[0_10px_24px_-14px_rgba(40,25,5,0.7)] fade-in ${
                  l.text ? "bg-card border-cranberry/50" : "bg-card/95 border-line"
                }`}
              >
                <div className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
                  {NAME[who] ?? who} · line {l.n}
                </div>
                {l.text ? (
                  <div className="text-[11.5px] leading-snug mt-1 text-ink">{l.text}</div>
                ) : (
                  <div className="mt-1.5 space-y-1">
                    <div className="redact h-[7px]" style={{ width: `${Math.min(100, 30 + l.length)}%` }} />
                    {l.length > 40 && <div className="redact h-[7px]" style={{ width: `${Math.min(80, l.length - 20)}%` }} />}
                  </div>
                )}
              </div>
            )}
            <Portrait id={who as StaffId} size={34} className={l ? "outline-2 outline-brass-2 outline-offset-2" : ""} />
          </div>
        );
      })}
      <div className="absolute -translate-x-1/2 -translate-y-1/2 walk" style={{ left: `${morselAt.x}%`, top: `${morselAt.y}%` }}>
        <Portrait id="morsel" size={30} />
      </div>
      <div className="absolute right-3 bottom-3 font-mono text-[10px] text-ink-2 bg-card/85 border border-line rounded px-2 py-1">
        {SPRITES.downstairs} · {SPRITES.catflap}
      </div>
    </div>
  );
}

function BaizeDoor({ st, data, goCat }: { st: State; data: WindowData | null; goCat: () => void }) {
  if (!st.windowUnlocked)
    return (
      <div className="h-full grid place-items-center px-6 text-center baize text-paper">
        <div className="max-w-md">
          <div className="mx-auto w-16 h-24 rounded-full border-2 border-brass/70 grid place-items-center">
            <Icon name="keyhole" className="w-8 h-8 text-brass-2" />
          </div>
          <div className="font-serif text-[36px] leading-tight mt-6">The baize door is shut.</div>
          <p className="text-paper/70 text-[15px] mt-2">
            Supper is served below stairs. The family does not go through this door. Someone in this house does.
          </p>
        </div>
      </div>
    );
  if (!data)
    return (
      <div className="h-full grid place-items-center px-6 text-center">
        <div>
          <div className="font-serif italic text-[30px] text-muted">Kneeling at the keyhole…</div>
          <div className="font-mono text-[11px] text-faint mt-2">reading {SPRITES.downstairs}:~/supper/minutes.md</div>
        </div>
      </div>
    );
  return (
    <div className="h-full overflow-y-auto scroll-thin">
      <div className="max-w-[1000px] mx-auto px-5 py-7">
        {data.toast && (
          <div className="mb-5 fade-in flex items-center gap-2 rounded-full border border-oxblood/30 bg-cranberry-soft/70 px-4 py-2 font-mono text-[12px] text-oxblood w-fit">
            <Icon name="diamond" className="w-3.5 h-3.5" /> {data.toast.text}
          </div>
        )}
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="font-mono text-[11px] tracking-[0.16em] text-muted">BELOW STAIRS · HARVEST SUPPER</div>
            <h2 className="font-serif text-[40px] sm:text-[48px] leading-none mt-2">
              Behind the <span className="serif-italic">baize door</span>
            </h2>
            <p className="text-ink-2 text-[15px] mt-2">You can see who's talking. You can't hear a word.</p>
          </div>
          <div className="text-right">
            <div className="font-mono text-[10.5px] tracking-[0.14em] text-muted">LINES ABOUT YOU TONIGHT</div>
            <div className="font-serif text-[56px] leading-none">{data.mentions}</div>
          </div>
        </div>

        <div className="mt-6 gilt rounded-[6px]">
          <Downstairs data={data} st={st} />
        </div>

        <div className="grid md:grid-cols-[1fr_340px] gap-5 mt-6">
          <div className="rounded-[18px] border border-line bg-card">
            <div className="px-5 py-3 border-b border-line flex items-center justify-between">
              <div className="font-serif text-[22px]">Through the keyhole</div>
              <div className="font-mono text-[11px] text-muted">supper/minutes.md</div>
            </div>
            <div className="px-5 py-3 space-y-2.5">
              {data.lines.map((l) => (
                <div key={l.n} className="flex items-center gap-3 min-h-6">
                  <span className="font-mono text-[11px] text-faint w-5 text-right">{l.n}</span>
                  <span className="font-serif text-[18px] w-[104px] shrink-0">{NAME[l.who] ?? l.who}</span>
                  {l.text ? (
                    <span className="text-[13.5px] bg-cranberry-soft rounded-[4px] px-2 py-1 leading-snug">
                      {l.text}
                      <button onClick={goCat} className="ml-2 font-mono text-[10px] text-cranberry align-middle">
                        via Morsel
                      </button>
                    </span>
                  ) : (
                    <span className="redact h-3" style={{ width: `${Math.min(100, 14 + l.length)}%` }} />
                  )}
                </div>
              ))}
              {data.lines.length === 0 && <div className="text-muted text-[13px] py-2">The table is quiet. Suspiciously.</div>}
            </div>
          </div>
          <div className="paper rounded-[4px] p-6 border-[8px] border-[#6b4a22]/85 shadow-[0_18px_40px_-24px_rgba(40,20,0,0.7)]">
            <div className="text-center font-serif text-[26px] leading-none">The House Rules</div>
            <div className="w-12 h-px bg-ink/30 mx-auto my-3" />
            <ol className="space-y-1.5 font-serif text-[17.5px] leading-snug">
              {data.rules.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-muted w-5 shrink-0">{i + 1}.</span>
                  <span>
                    <RuleText text={r} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- receipts ----------------

function Receipts({ staff, onClose }: { staff: Staff | null; onClose?: () => void }) {
  const [list, setList] = useState<Receipt[]>([]);
  useEffect(() => {
    const go = async () => {
      try {
        const r = await api<{ receipts: Receipt[] }>("/api/receipts");
        setList(r.receipts);
      } catch {}
    };
    go();
    const t = setInterval(go, 2500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="h-full overflow-y-auto scroll-thin p-5 space-y-6 text-[13px]">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-serif text-[28px] leading-none">Receipts</div>
          <div className="text-muted text-[12px] mt-1">Every real call your evening caused.</div>
        </div>
        {onClose && (
          <button onClick={onClose} className="w-8 h-8 grid place-items-center rounded-full border border-line text-muted" aria-label="Close">
            <Icon name="close" className="w-4 h-4" />
          </button>
        )}
      </div>

      <section>
        <div className="font-mono text-[10.5px] tracking-[0.14em] text-muted mb-2">SPRITES, LIVE</div>
        <div className="space-y-1.5">
          {[SPRITES.upstairs, SPRITES.downstairs, SPRITES.catflap].map((n) => {
            const s = staff?.sprites[n];
            return (
              <div key={n} className="flex items-center justify-between rounded-[10px] border border-line bg-card px-3 py-2">
                <span className="font-mono text-[12px]">{n}</span>
                <span className="text-[12px] text-ink-2">{s === "running" ? "awake" : s === "warm" ? "dozing" : s === "cold" ? "asleep" : "…"}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-2 rounded-[10px] border border-line bg-card px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="font-medium">Meta connector</span>
            <span className="font-mono text-[11px] text-muted">{staff?.connector.model ?? "muse-spark-1.3"}</span>
          </div>
          <div className="font-mono text-[10.5px] text-muted break-all mt-0.5">gateway/meta/{staff?.connector.id ?? "…"}</div>
          <div className="text-[11.5px] text-muted mt-1">The key is held by Fly's gateway. No Sprite has it.</div>
        </div>
      </section>

      <section>
        <div className="font-mono text-[10.5px] tracking-[0.14em] text-muted mb-2">YOUR CALLS ({list.length})</div>
        {list.length === 0 && <div className="text-muted text-[12.5px]">Nothing yet. Ring for Pemberton.</div>}
        <ol className="space-y-2">
          {[...list].reverse().map((r, i) => (
            <li key={i} className="rounded-[10px] border border-line bg-card px-3 py-2">
              <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-muted">
                <span>{clock(r.at)}</span>
                <span>
                  {r.status} · {r.ms} ms
                </span>
              </div>
              <div className="text-[12.5px] text-ink mt-0.5">{r.what}</div>
              <div className="font-mono text-[10.5px] text-ink-2 break-all mt-0.5">
                <span className={/restore/.test(r.target) ? "text-oxblood" : "text-baize"}>{r.method}</span> {r.target}
              </div>
              {r.result && <div className="font-mono text-[10.5px] text-muted mt-0.5">→ {r.result}</div>}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="font-mono text-[10.5px] tracking-[0.14em] text-muted mb-2">DOWNSTAIRS CHECKPOINTS</div>
        <ol className="relative border-l border-line ml-1.5 space-y-3 pl-4">
          {(staff?.checkpoints ?? []).map((c) => (
            <li key={c.id} className="relative">
              <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rotate-45 bg-card border border-brass" />
              <div className="font-mono text-[11.5px]">
                {c.id} <span className="text-muted">· {clock(c.create_time)}</span>
              </div>
              <div className="text-[12px] text-ink-2 leading-snug">{c.comment}</div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

// ---------------- app ----------------

export default function App() {
  const [st, setSt] = useState<State | null>(null);
  const [staff, setStaff] = useState<Staff | null>(null);
  const [win, setWin] = useState<WindowData | null>(null);
  const [view, setView] = useState<View>("study");
  const [panel, setPanel] = useState(typeof window !== "undefined" && window.innerWidth >= 1280);

  const refresh = useCallback(async () => {
    try {
      setSt(await api<State>("/api/state"));
    } catch {}
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 1500);
    return () => clearInterval(t);
  }, [refresh]);

  useEffect(() => {
    const go = async () => {
      try {
        setStaff(await api<Staff>("/api/staff"));
      } catch {}
    };
    go();
    const t = setInterval(go, 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (view !== "door" || !st?.windowUnlocked) return;
    const go = async () => {
      try {
        setWin(await api<WindowData>("/api/window"));
      } catch {}
    };
    go();
    const t = setInterval(go, 3500);
    return () => clearInterval(t);
  }, [view, st?.windowUnlocked, st?.busy.restore, st?.restored]);

  useEffect(() => {
    if (view === "catflap" && st && st.unreadMorsel > 0) api<State>("/api/morsel/read", {}).then(setSt).catch(() => {});
  }, [view, st?.unreadMorsel]);

  const send = async (text: string) => {
    if (!st) return;
    setView("study");
    setSt({ ...st, pem: [...st.pem, { id: "tmp", from: "you", kind: "text", text, ts: Date.now() }], busy: { ...st.busy, pem: true } });
    try {
      setSt(await api<State>("/api/pem", { text }));
    } catch {
      refresh();
    }
  };
  const why = async () => setSt(await api<State>("/api/morsel/why", {}));
  const confront = async () => {
    setView("study");
    setSt(await api<State>("/api/confront", {}));
  };
  const reset = async () => {
    setSt(await api<State>("/api/reset", {}));
    setWin(null);
    setView("study");
  };

  if (!st) return <div className="paper h-full" />;

  const nav: { id: View; label: string; sub: string; icon: React.ReactNode; badge: number }[] = [
    { id: "study", label: "The Study", sub: "Pemberton", icon: <Portrait id="pemberton" size={26} />, badge: 0 },
    { id: "catflap", label: "The Cat Flap", sub: "Morsel", icon: <Portrait id="morsel" size={26} />, badge: st.unreadMorsel },
    {
      id: "door",
      label: "The Baize Door",
      sub: st.windowUnlocked ? "below stairs" : "shut",
      icon: (
        <div className="w-[26px] h-[29px] rounded-full border border-brass/60 grid place-items-center">
          <Icon name={st.windowUnlocked ? "keyhole" : "lock"} className="w-3.5 h-3.5 text-brass-2" />
        </div>
      ),
      badge: 0,
    },
  ];
  const head =
    view === "study"
      ? { title: "The Study", sub: `Pemberton · ${SPRITES.upstairs}` }
      : view === "catflap"
        ? { title: "The Cat Flap", sub: `Morsel · ${SPRITES.catflap}` }
        : { title: "The Baize Door", sub: `below stairs · ${SPRITES.downstairs}` };

  return (
    <div className="h-full w-full flex paper">
      <aside className="hidden md:flex w-[268px] shrink-0 flex-col baize text-paper">
        <a href="/" className="px-5 pt-5 pb-5 block">
          <Logo light size="text-[30px]" />
        </a>
        <div className="px-4">
          <button
            onClick={() => setView("study")}
            className="w-full h-11 rounded-full bg-brass-2 text-ink text-[14px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#e2c27e]"
          >
            <Bell className="w-4 h-4" /> Ring for Pemberton
          </button>
        </div>
        <nav className="px-3 mt-5 space-y-1">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={`w-full flex items-center gap-3 px-3 h-[52px] rounded-[12px] text-left transition ${
                view === n.id ? "bg-paper/12 ring-1 ring-paper/15" : "hover:bg-paper/6"
              }`}
            >
              {n.icon}
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] leading-tight">{n.label}</span>
                <span className="block text-[11.5px] text-paper/50 leading-tight mt-0.5">{n.sub}</span>
              </span>
              {n.badge > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-cranberry text-white text-[11px] grid place-items-center">{n.badge}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="px-5 mt-7 font-mono text-[10px] tracking-[0.18em] text-brass-2/80">THE BELL BOARD</div>
        <div className="px-3 mt-2 space-y-0.5">
          {STAFF.filter((s) => s.id !== "morsel").map((s) => {
            const l = lamp(staff?.sprites[s.sprite]);
            return (
              <div key={s.id} className="flex items-center gap-3 px-3 h-11">
                <Portrait id={s.id} size={24} />
                <span className="flex-1 min-w-0">
                  <span className="block text-[13px] leading-tight">{s.name}</span>
                  <span className="block font-mono text-[9.5px] text-paper/40 leading-tight truncate">{s.sprite}</span>
                </span>
                <span title={l.label} className={`w-2.5 h-2.5 rounded-full ${l.cls}`} />
              </div>
            );
          })}
        </div>
        <div className="mt-auto p-3 space-y-2">
          <button
            onClick={() => setPanel((p) => !p)}
            className="w-full h-10 rounded-[10px] border border-paper/15 text-[13px] text-paper/85 inline-flex items-center justify-center gap-2 hover:bg-paper/6"
          >
            <Icon name="receipt" className="w-4 h-4" /> Receipts · {st.receiptCount}
          </button>
          <button onClick={reset} className="w-full h-9 text-[12px] text-paper/55 hover:text-paper inline-flex items-center justify-center gap-2">
            <Icon name="reset" className="w-3.5 h-3.5" /> Start the evening again
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 flex flex-col">
        <header className="h-[60px] shrink-0 border-b border-line flex items-center gap-3 px-4 sm:px-6 bg-paper/80">
          <a href="/" className="md:hidden">
            <Logo size="text-[22px]" />
          </a>
          <div className="hidden md:block">
            <div className="font-serif text-[24px] leading-none">{head.title}</div>
            <div className="font-mono text-[10.5px] text-muted mt-1">{head.sub}</div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={reset} className="md:hidden h-9 w-9 grid place-items-center rounded-full border border-line text-muted" aria-label="Start again">
              <Icon name="reset" className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPanel((p) => !p)}
              className="h-9 px-3 rounded-full border border-line bg-card text-[12.5px] text-ink-2 inline-flex items-center gap-1.5 hover:border-ink/40"
            >
              <Icon name="receipt" className="w-4 h-4" /> Receipts
              <span className="font-mono text-[11px] text-muted">{st.receiptCount}</span>
            </button>
          </div>
        </header>
        <div className="md:hidden flex gap-1 p-2 border-b border-line bg-paper-2/60">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={`flex-1 h-9 rounded-full text-[12.5px] inline-flex items-center justify-center gap-1.5 ${
                view === n.id ? "bg-card border border-line" : "text-muted"
              }`}
            >
              {n.label.replace("The ", "")}
              {n.badge > 0 && <span className="w-2 h-2 rounded-full bg-cranberry" />}
            </button>
          ))}
        </div>
        <div className="flex-1 min-h-0">
          {view === "study" && <Study st={st} send={send} />}
          {view === "catflap" && <CatFlap st={st} why={why} confront={confront} openDoor={() => setView("door")} />}
          {view === "door" && <BaizeDoor st={st} data={win} goCat={() => setView("catflap")} />}
        </div>
      </main>

      {panel && (
        <aside className="fixed inset-0 z-40 bg-paper xl:static xl:z-auto xl:w-[330px] xl:shrink-0 xl:border-l border-line xl:bg-paper-2/40">
          <Receipts staff={staff} onClose={() => setPanel(false)} />
        </aside>
      )}
    </div>
  );
}
