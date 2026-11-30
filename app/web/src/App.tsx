import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// ---------------- types ----------------

type Line = { who: string; text: string };
type Excerpt = { sprite: string; path: string; start: number; end: number; lines: Line[]; flag?: boolean; note?: string };
type Msg = {
  id: string;
  from: "you" | "pem" | "morsel" | "system";
  kind: "text" | "email" | "excerpt" | "event";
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
type View = "pem" | "morsel" | "window";

const STAFF = [
  { id: "pemberton", name: "Pemberton", role: "Assistant", sprite: "bramblemoor-hall" },
  { id: "ledger", name: "Ledger", role: "Memory", sprite: "bramblemoor-barn" },
  { id: "sprout", name: "Sprout", role: "Junior", sprite: "bramblemoor-barn" },
  { id: "tally", name: "Tally", role: "Accounts", sprite: "bramblemoor-barn" },
  { id: "hob", name: "Hob", role: "Heating", sprite: "bramblemoor-barn" },
];
const NAME: Record<string, string> = Object.fromEntries(STAFF.map((s) => [s.id, s.name]));

const SUGGESTIONS = [
  { title: "Thank my team", body: "Write an email thanking my team. Make it sound like it came from me.", icon: "mail" },
  { title: "Late rent", body: "Tell my landlord the rent will be a few days late again.", icon: "home" },
  { title: "Conference bio", body: "Write a short speaker bio for me for a tech conference.", icon: "mic" },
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

const stateWord = (s?: string) =>
  s === "running" ? "awake" : s === "warm" ? "dozing" : s === "cold" ? "asleep" : "…";
const stateColor = (s?: string) =>
  s === "running" ? "bg-wheat" : s === "warm" ? "bg-[#e3c88f]" : "bg-[#cfc8bc]";
const time = (iso: string | number) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

// ---------------- icons ----------------

function Icon({ name, className = "w-4 h-4" }: { name: string; className?: string }) {
  const p: Record<string, React.ReactNode> = {
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
    chat: <path d="M5 18.5V6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5v8a1.5 1.5 0 0 1-1.5 1.5H8.5L5 18.5Z" />,
    window: (
      <>
        <rect x="4.5" y="4.5" width="15" height="15" rx="1.5" />
        <path d="M12 4.5v15M4.5 12h15" />
      </>
    ),
    lock: (
      <>
        <rect x="5.5" y="10.5" width="13" height="9" rx="2" />
        <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      </>
    ),
    send: <path d="M5 12h13M13 6l6 6-6 6" />,
    mail: (
      <>
        <rect x="4" y="6" width="16" height="12" rx="2" />
        <path d="m4.5 7 7.5 6 7.5-6" />
      </>
    ),
    home: <path d="M4.5 11 12 4.5l7.5 6.5V19a.5.5 0 0 1-.5.5h-4.5v-5h-5v5H5a.5.5 0 0 1-.5-.5Z" />,
    mic: (
      <>
        <rect x="9" y="4" width="6" height="10" rx="3" />
        <path d="M6 11a6 6 0 0 0 12 0M12 17v3" />
      </>
    ),
    reset: <path d="M5 12a7 7 0 1 0 2.05-4.95M5 5v4h4" />,
    diamond: <path d="m12 4 8 8-8 8-8-8Z" />,
    panel: (
      <>
        <rect x="4" y="5" width="16" height="14" rx="2" />
        <path d="M15 5v14" />
      </>
    ),
    chip: (
      <>
        <rect x="7" y="7" width="10" height="10" rx="1.5" />
        <path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3" />
      </>
    ),
    key: (
      <>
        <circle cx="8" cy="14" r="3.5" />
        <path d="m10.5 11.5 8-8M16 6l2 2M14 8l1.5 1.5" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {p[name]}
    </svg>
  );
}

function Cat({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M4.5 4.2c.3-.4.9-.3 1.1.1L8 8.4a9.6 9.6 0 0 1 8 0l2.4-4.1c.2-.4.8-.5 1.1-.1.2.2.2.5.2.8l-.6 6.3A7.5 7.5 0 0 1 12 20a7.5 7.5 0 0 1-7.1-8.7L4.3 5c0-.3 0-.6.2-.8Z" />
      <circle cx="9.3" cy="13" r="1" fill="#fff" />
      <circle cx="14.7" cy="13" r="1" fill="#fff" />
      <path d="M11.2 15.6h1.6l-.8.8Z" fill="#fff" />
    </svg>
  );
}

function Flag({ className = "" }: { className?: string }) {
  return (
    <div className={`inline-flex items-end gap-0 select-none ${className}`} title="Morsel's flag">
      <div className="w-[2px] h-6 bg-ink-2 rounded-full" />
      <div className="-ml-[1px] mb-2.5 bg-cranberry text-white font-mono text-[9px] tracking-[0.12em] pl-1.5 pr-3 py-[3px] [clip-path:polygon(0_0,100%_0,82%_50%,100%_100%,0_100%)]">
        MORSEL
      </div>
    </div>
  );
}

// ---------------- small parts ----------------

function Avatar({ who, size = 28 }: { who: "pem" | "morsel"; size?: number }) {
  if (who === "pem") return <div className="orb rounded-full shrink-0" style={{ width: size, height: size }} />;
  return (
    <div className="rounded-full shrink-0 bg-cranberry-soft text-cranberry grid place-items-center" style={{ width: size, height: size }}>
      <Cat className="w-[60%] h-[60%]" />
    </div>
  );
}

function Typing({ who, label }: { who: "pem" | "morsel"; label: string }) {
  return (
    <div className="flex items-center gap-3 fade-in">
      <Avatar who={who} />
      <div className="text-[13px] text-muted flex items-center gap-2">
        {label}
        <span className="dot-pulse inline-flex gap-[3px]">
          <span className="w-1 h-1 rounded-full bg-muted" />
          <span className="w-1 h-1 rounded-full bg-muted" />
          <span className="w-1 h-1 rounded-full bg-muted" />
        </span>
      </div>
    </div>
  );
}

function EmailCard({ email }: { email: { subject: string; body: string } }) {
  const body = email.body.replace(/\n?—\s*$/, "");
  return (
    <div className="rounded-2xl border border-line bg-white max-w-[560px] overflow-hidden shadow-[0_1px_0_rgba(0,0,0,0.02)]">
      <div className="px-5 py-3 border-b border-line flex items-center gap-2 text-[13px]">
        <Icon name="mail" className="w-4 h-4 text-muted" />
        <span className="text-muted">Subject</span>
        <span className="font-medium">{email.subject}</span>
      </div>
      <div className="px-5 pt-4 pb-5 text-[14.5px] leading-relaxed whitespace-pre-wrap text-ink-2">{body}</div>
      <div className="px-5 pb-5 flex items-center gap-2 text-[14.5px] text-ink-2">
        —<span className="inline-block w-28 border-b border-dashed border-faint translate-y-1" />
      </div>
    </div>
  );
}

function ExcerptCard({ x }: { x: Excerpt }) {
  return (
    <div className="max-w-[560px] w-full">
      <div className="torn bg-white border border-line rounded-t-2xl overflow-hidden relative">
        <div className="px-4 py-2.5 border-b border-line font-mono text-[11.5px] text-muted flex flex-wrap gap-x-2 items-center bg-paper">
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

function Bubble({ m }: { m: Msg }) {
  if (m.kind === "event")
    return (
      <div className="flex justify-center fade-in">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 font-mono text-[11.5px] text-ink-2">
          <Icon name="diamond" className="w-3 h-3 text-wheat" />
          {m.text}
        </div>
      </div>
    );
  if (m.from === "you")
    return (
      <div className="flex justify-end fade-in">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-cream border border-line-2/60 px-4 py-2.5 text-[14.5px] leading-relaxed">
          {m.text}
        </div>
      </div>
    );
  const who = m.from === "morsel" ? "morsel" : "pem";
  return (
    <div className="flex gap-3 fade-in">
      <Avatar who={who} />
      <div className="min-w-0 flex-1 pt-0.5">
        {m.kind === "email" && m.email ? (
          <EmailCard email={m.email} />
        ) : m.kind === "excerpt" && m.excerpt ? (
          <ExcerptCard x={m.excerpt} />
        ) : (
          <div className="text-[14.5px] leading-relaxed whitespace-pre-wrap text-ink max-w-[640px]">{m.text}</div>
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
    <div className="rounded-2xl border border-line bg-white shadow-[0_8px_30px_-12px_rgba(60,40,10,0.12)] focus-within:border-line-2">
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
        className="w-full resize-none bg-transparent px-4 pt-3.5 text-[14.5px] outline-none placeholder:text-faint"
      />
      <div className="flex items-center justify-between px-3 pb-3">
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted pl-1">
          <Icon name="chip" className="w-3.5 h-3.5" /> meta · muse-spark-1.3
        </div>
        <button
          onClick={send}
          disabled={disabled || !t.trim()}
          className="h-9 w-9 rounded-full bg-ink text-white grid place-items-center disabled:opacity-30 transition"
          aria-label="Send"
        >
          <Icon name="send" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ---------------- views ----------------

function PemView({ st, send }: { st: State; send: (t: string) => void }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [st.pem.length, st.busy.pem, st.busy.restore]);
  const greet = "Good evening.";

  if (st.pem.length === 0)
    return (
      <div className="h-full overflow-y-auto scroll-thin">
        <div className="min-h-full flex flex-col items-center justify-center px-5 py-10">
          <div className="orb orb-breathe w-24 h-24 rounded-full mb-7" />
          <div className="font-serif text-[22px] italic text-wheat">{greet}</div>
          <h1 className="font-serif text-[34px] sm:text-[40px] leading-tight text-center mt-1">Everyone's working.</h1>
          <p className="text-muted text-[14px] mt-2 text-center max-w-md">
            Pemberton runs your errands from a Fly Sprite. Ask for anything.
          </p>
          <div className="w-full max-w-[640px] mt-8">
            <Composer onSend={send} disabled={st.busy.pem} placeholder="Ask Pemberton anything…" />
          </div>
          <div className="w-full max-w-[640px] grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            {SUGGESTIONS.map((s) => (
              <button
                key={s.title}
                onClick={() => send(s.body)}
                className="text-left rounded-2xl border border-line bg-white/70 hover:bg-white px-4 py-3.5 transition group"
              >
                <Icon name={s.icon} className="w-4 h-4 text-muted group-hover:text-wheat" />
                <div className="text-[13.5px] font-medium mt-2.5">{s.title}</div>
                <div className="text-[12.5px] text-muted mt-0.5 leading-snug line-clamp-2">{s.body}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto scroll-thin">
        <div className="max-w-[720px] mx-auto px-5 py-8 space-y-6">
          {st.pem.map((m) => (
            <Bubble key={m.id} m={m} />
          ))}
          {st.busy.pem && <Typing who="pem" label="Pemberton is seeing to it" />}
          {st.busy.restore && <Typing who="pem" label="Pemberton is checking the barn" />}
          <div ref={end} />
        </div>
      </div>
      <div className="max-w-[720px] w-full mx-auto px-5 pb-4">
        <Composer onSend={send} disabled={st.busy.pem || st.busy.restore} placeholder="Reply to Pemberton…" />
        <div className="font-mono text-[10.5px] text-faint mt-2 px-1">pemberton · runs on sprite bramblemoor-hall</div>
      </div>
    </div>
  );
}

function MorselView({
  st,
  why,
  confront,
  openWindow,
}: {
  st: State;
  why: () => void;
  confront: () => void;
  openWindow: () => void;
}) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [st.morsel.length]);
  if (st.morsel.length === 0)
    return (
      <div className="h-full grid place-items-center px-6 text-center">
        <div>
          <div className="mx-auto w-14 h-14 rounded-full bg-cranberry-soft text-cranberry grid place-items-center">
            <Cat className="w-7 h-7" />
          </div>
          <div className="font-serif text-2xl mt-4">Morsel is asleep on the boiler.</div>
          <p className="text-muted text-[14px] mt-1.5">
            {st.busy.supper ? "Supper has started below stairs." : "Ask Pemberton for something. Morsel hears everything eventually."}
          </p>
        </div>
      </div>
    );
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto scroll-thin">
        <div className="max-w-[720px] mx-auto px-5 py-8 space-y-5">
          {st.morsel.map((m) => (
            <Bubble key={m.id} m={m} />
          ))}
          {st.busy.supper && <Typing who="morsel" label="Morsel is under the table" />}
          <div ref={end} />
        </div>
      </div>
      <div className="max-w-[720px] w-full mx-auto px-5 pb-5 flex flex-wrap gap-2">
        {st.canConfront && (
          <button onClick={confront} className="rounded-full bg-ink text-white px-4 py-2.5 text-[13.5px] font-medium">
            Confront Pemberton
          </button>
        )}
        {!st.morselWhyDone && (
          <button onClick={why} className="rounded-full border border-line-2 bg-white px-4 py-2.5 text-[13.5px]">
            Why are you telling me this?
          </button>
        )}
        <button onClick={openWindow} className="rounded-full border border-line-2 bg-white px-4 py-2.5 text-[13.5px] inline-flex items-center gap-2">
          <Icon name="window" className="w-4 h-4" /> Look through the window
        </button>
      </div>
    </div>
  );
}

// The seating plan, drawn like a place-card plan for a formal supper.
function SeatingPlan({ lines, speaking }: { lines: WindowData["lines"]; speaking: Set<string> }) {
  const seats = [
    { id: "pemberton", x: 150, y: 150, side: "head" },
    { id: "ledger", x: 270, y: 62, side: "top" },
    { id: "tally", x: 450, y: 62, side: "top" },
    { id: "sprout", x: 270, y: 238, side: "bottom" },
    { id: "hob", x: 450, y: 238, side: "bottom" },
  ];
  const last = new Map<string, WindowData["lines"][number]>();
  for (const l of lines) last.set(l.who, l);
  return (
    <svg viewBox="0 0 720 300" className="w-full h-auto">
      <defs>
        <pattern id="boards" width="40" height="300" patternUnits="userSpaceOnUse">
          <path d="M40 0v300" stroke="#efe8dc" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="720" height="300" rx="18" fill="#fbf8f2" />
      <rect x="0" y="0" width="720" height="300" rx="18" fill="url(#boards)" />
      {/* table */}
      <rect x="180" y="112" width="380" height="76" rx="38" fill="#fff" stroke="#e2dbcf" />
      <rect x="196" y="146" width="348" height="8" rx="4" fill="#f8e7e8" />
      {/* plates */}
      {[270, 450].map((x) => (
        <g key={x}>
          <circle cx={x} cy={128} r={10} fill="#fff" stroke="#e2dbcf" />
          <circle cx={x} cy={172} r={10} fill="#fff" stroke="#e2dbcf" />
        </g>
      ))}
      <circle cx={206} cy={150} r={10} fill="#fff" stroke="#e2dbcf" />
      {/* deviled eggs */}
      <g transform="translate(355 150)">
        <ellipse rx="22" ry="11" fill="#fff" stroke="#e2dbcf" />
        {[-10, 0, 10].map((dx) => (
          <g key={dx} transform={`translate(${dx} 0)`}>
            <ellipse rx="4.5" ry="3.2" fill="#fffdf6" stroke="#e8dfcc" />
            <circle r="1.8" fill="#e9b949" />
          </g>
        ))}
      </g>
      {/* Morsel's seat: an empty plate with his flag in the mashed potato */}
      <g transform="translate(615 150)">
        <circle r="13" fill="#fff" stroke="#e2dbcf" />
        <ellipse cy="2" rx="7" ry="4.5" fill="#f3ead6" />
        <path d="M0 2 V-14" stroke="#4a453e" strokeWidth="1.2" />
        <path d="M0 -14 h11 l-3 3.5 l3 3.5 h-11z" fill="#b23a48" />
        <text x="0" y="34" textAnchor="middle" fontFamily="EB Garamond" fontStyle="italic" fontSize="12.5" fill="#8c857a">
          Morsel (not invited)
        </text>
      </g>
      {/* place cards */}
      {seats.map((s) => {
        const on = speaking.has(s.id);
        const w = 118;
        const h = 40;
        const cx = s.side === "head" ? s.x - 46 : s.x;
        const cy = s.side === "top" ? s.y - 20 : s.side === "bottom" ? s.y + 20 : s.y;
        const l = last.get(s.id);
        return (
          <g key={s.id}>
            <rect
              x={cx - w / 2}
              y={cy - h / 2}
              width={w}
              height={h}
              rx="8"
              fill="#fff"
              stroke={on ? "#c9942f" : "#e2dbcf"}
              strokeWidth={on ? 1.6 : 1}
            />
            <text x={cx} y={cy - 1} textAnchor="middle" fontFamily="EB Garamond" fontSize="16" fill="#1d1b18">
              {NAME[s.id]}
            </text>
            <text x={cx} y={cy + 12} textAnchor="middle" fontFamily="Geist Mono" fontSize="8.5" letterSpacing="0.08em" fill="#8c857a">
              {STAFF.find((x) => x.id === s.id)?.role.toUpperCase()}
            </text>
            {on && <circle cx={cx + w / 2 - 9} cy={cy - h / 2 + 9} r="3.2" fill="#c9942f" />}
            {l && !l.text && (
              <rect
                x={cx - w / 2 + 6}
                y={s.side === "bottom" ? cy + h / 2 + 10 : s.side === "top" ? cy - h / 2 - 16 : cy + h / 2 + 10}
                width={Math.min(w + 20, 30 + l.length * 1.4)}
                height="7"
                rx="3.5"
                fill="#d9d2c6"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function WindowView({ st, data, goMorsel }: { st: State; data: WindowData | null; goMorsel: () => void }) {
  if (!st.windowUnlocked)
    return (
      <div className="h-full grid place-items-center px-6 text-center">
        <div className="max-w-sm">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-cream border border-line grid place-items-center text-muted">
            <Icon name="lock" className="w-6 h-6" />
          </div>
          <div className="font-serif text-2xl mt-4">The curtains are drawn.</div>
          <p className="text-muted text-[14px] mt-1.5">
            Supper is served below stairs. Someone in this house knows what's said there.
          </p>
        </div>
      </div>
    );
  if (!data)
    return (
      <div className="h-full grid place-items-center px-6 text-center">
        <div>
          <div className="font-serif text-2xl italic text-muted">Drawing back the curtain…</div>
          <div className="font-mono text-[11px] text-faint mt-2">reading bramblemoor-barn:~/supper/minutes.md</div>
        </div>
      </div>
    );
  const speaking = new Set((data?.lines ?? []).slice(-4).map((l) => l.who));
  return (
    <div className="h-full overflow-y-auto scroll-thin">
      <div className="max-w-[860px] mx-auto px-5 py-7">
        {data?.toast && (
          <div className="mb-5 fade-in flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 font-mono text-[12px] text-ink-2">
            <Icon name="diamond" className="w-3.5 h-3.5 text-wheat" /> {data.toast.text}
          </div>
        )}
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="font-mono text-[11px] tracking-[0.12em] text-muted">BELOW STAIRS · BRAMBLEMOOR-BARN</div>
            <h2 className="font-serif text-[32px] leading-tight mt-1">Harvest Supper</h2>
            <p className="text-muted text-[14px]">You're at the window. You can see who's talking. You can't hear a word.</p>
          </div>
          <div className="rounded-2xl border border-line bg-white px-4 py-3 text-right">
            <div className="font-mono text-[10.5px] tracking-[0.1em] text-muted">LINES ABOUT YOU TONIGHT</div>
            <div className="font-serif text-[30px] leading-none mt-1">{data?.mentions ?? "—"}</div>
          </div>
        </div>

        <div className="mt-6 rounded-[20px] border border-line bg-white p-2">
          <div className="rounded-[16px] overflow-hidden ring-8 ring-cream">
            <SeatingPlan lines={data?.lines ?? []} speaking={speaking} />
          </div>
        </div>

        <div className="grid md:grid-cols-[1fr_300px] gap-5 mt-5">
          <div className="rounded-2xl border border-line bg-white">
            <div className="px-5 py-3 border-b border-line flex items-center justify-between">
              <div className="text-[13px] font-medium">Through the glass</div>
              <div className="font-mono text-[11px] text-muted">supper/minutes.md</div>
            </div>
            <div className="px-5 py-3 space-y-2.5">
              {(data?.lines ?? []).map((l) => (
                <div key={l.n} className="flex items-center gap-3 min-h-6">
                  <span className="font-mono text-[11px] text-faint w-5 text-right">{l.n}</span>
                  <span className="font-serif text-[15px] w-24 shrink-0">{NAME[l.who] ?? l.who}</span>
                  {l.text ? (
                    <span className="text-[13.5px] bg-cranberry-soft/70 rounded-md px-2 py-1 leading-snug">
                      {l.text}
                      <button onClick={goMorsel} className="ml-2 font-mono text-[10px] text-cranberry align-middle">
                        via Morsel
                      </button>
                    </span>
                  ) : (
                    <span className="redact h-3" style={{ width: `${Math.min(100, 14 + l.length)}%` }} />
                  )}
                </div>
              ))}
              {data && data.lines.length === 0 && <div className="text-muted text-[13px] py-2">The table is quiet. Suspiciously.</div>}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-paper p-5">
            <div className="text-center font-mono text-[10.5px] tracking-[0.18em] text-muted">PAINTED ON THE WALL</div>
            <div className="text-center font-serif text-[20px] mt-1">The House Rules</div>
            <ol className="mt-3 space-y-1.5 font-serif text-[15px] leading-snug">
              {(data?.rules ?? []).map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-muted w-4 shrink-0">{i + 1}.</span>
                  <span>
                    {r.split(/(\*[^*]+\*)/).map((part, j) =>
                      part.startsWith("*") ? (
                        <em key={j} className="text-cranberry">
                          {" "}
                          {part.slice(1, -1)}
                        </em>
                      ) : (
                        <span key={j}>{part}</span>
                      ),
                    )}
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

// ---------------- inspector ----------------

function Inspector({ staff, st, view }: { staff: Staff | null; st: State; view: View }) {
  const sp = staff?.sprites ?? {};
  const copies = st.morsel.filter((m) => m.kind === "excerpt").length;
  return (
    <div className="h-full overflow-y-auto scroll-thin p-5 space-y-6 text-[13px]">
      <section>
        <div className="flex items-center gap-3">
          {view === "morsel" ? <Avatar who="morsel" size={40} /> : <Avatar who="pem" size={40} />}
          <div>
            <div className="font-medium text-[14px]">{view === "morsel" ? "Morsel" : view === "window" ? "The Barn" : "Pemberton"}</div>
            <div className="text-muted text-[12px]">{view === "morsel" ? "The cat" : view === "window" ? "Below stairs" : "Your assistant"}</div>
          </div>
        </div>
        {view === "morsel" && (
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            <dt className="text-muted">Allegiance</dt>
            <dd>Undeclared</dd>
            <dt className="text-muted">Grievance</dt>
            <dd>1 deviled egg</dd>
            <dt className="text-muted">Copies kept</dt>
            <dd className="font-mono text-[12px]">{copies} · ~/under-the-fridge</dd>
          </dl>
        )}
      </section>

      <section>
        <div className="font-mono text-[10.5px] tracking-[0.12em] text-muted mb-2">SPRITES</div>
        <div className="space-y-1.5">
          {["bramblemoor-hall", "bramblemoor-barn", "bramblemoor-morsel"].map((n) => (
            <div key={n} className="flex items-center justify-between rounded-lg border border-line bg-white px-3 py-2">
              <span className="font-mono text-[12px]">{n}</span>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-2">
                <span className={`w-2 h-2 rounded-full ${stateColor(sp[n])}`} />
                {stateWord(sp[n])}
              </span>
            </div>
          ))}
        </div>
        <p className="text-muted text-[11.5px] mt-2 leading-snug">
          Live from the Sprites API. Awake Staff are more equal than others.
        </p>
      </section>

      <section>
        <div className="font-mono text-[10.5px] tracking-[0.12em] text-muted mb-2">CONNECTOR</div>
        <div className="rounded-lg border border-line bg-white px-3 py-2.5 space-y-1">
          <div className="flex items-center gap-2">
            <Icon name="key" className="w-3.5 h-3.5 text-wheat" />
            <span className="font-medium">Meta</span>
            <span className="font-mono text-[11.5px] text-muted">{staff?.connector.model ?? "muse-spark-1.3"}</span>
          </div>
          <div className="font-mono text-[11px] text-muted break-all">gateway/meta/{staff?.connector.id ?? "…"}</div>
          <div className="text-[11.5px] text-muted">The key stays in Fly's gateway. No Sprite holds it.</div>
        </div>
      </section>

      <section>
        <div className="font-mono text-[10.5px] tracking-[0.12em] text-muted mb-2">BARN CHECKPOINTS</div>
        <ol className="relative border-l border-line ml-1.5 space-y-3 pl-4">
          {(staff?.checkpoints ?? []).map((c) => (
            <li key={c.id} className="relative">
              <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rotate-45 bg-white border border-wheat" />
              <div className="font-mono text-[11.5px]">
                {c.id} <span className="text-muted">· {time(c.create_time)}</span>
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
  const [view, setView] = useState<View>("pem");
  const [panel, setPanel] = useState(true);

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
    if (view !== "window" || !st?.windowUnlocked) return;
    const go = async () => {
      try {
        setWin(await api<WindowData>("/api/window"));
      } catch {}
    };
    go();
    const t = setInterval(go, 4000);
    return () => clearInterval(t);
  }, [view, st?.windowUnlocked, st?.busy.restore]);

  useEffect(() => {
    if (view === "morsel" && st && st.unreadMorsel > 0) api<State>("/api/morsel/read", {}).then(setSt).catch(() => {});
  }, [view, st?.unreadMorsel]);

  const send = async (text: string) => {
    if (!st) return;
    setView("pem");
    setSt({ ...st, pem: [...st.pem, { id: "tmp", from: "you", kind: "text", text, ts: Date.now() }], busy: { ...st.busy, pem: true } });
    try {
      setSt(await api<State>("/api/pem", { text }));
    } catch {
      refresh();
    }
  };
  const why = async () => setSt(await api<State>("/api/morsel/why", {}));
  const confront = async () => {
    setView("pem");
    setSt(await api<State>("/api/confront", {}));
  };
  const reset = async () => {
    setSt(await api<State>("/api/reset", {}));
    setWin(null);
    setView("pem");
  };

  const title = useMemo(() => (view === "pem" ? "Pemberton" : view === "morsel" ? "Morsel" : "The Window"), [view]);

  if (!st) return <div className="backdrop h-full" />;

  const nav = [
    { id: "pem" as View, label: "Pemberton", icon: <Avatar who="pem" size={18} />, badge: 0 },
    { id: "morsel" as View, label: "Morsel", icon: <Cat className="w-[18px] h-[18px] text-cranberry" />, badge: st.unreadMorsel },
    {
      id: "window" as View,
      label: "The Window",
      icon: <Icon name={st.windowUnlocked ? "window" : "lock"} className="w-[18px] h-[18px] text-muted" />,
      badge: 0,
    },
  ];

  return (
    <div className="backdrop h-full w-full sm:p-4 lg:p-6">
      <div className="h-full w-full bg-white/80 backdrop-blur-xl sm:rounded-[22px] sm:border border-white shadow-[0_30px_80px_-30px_rgba(80,50,10,0.35)] flex overflow-hidden">
        {/* sidebar */}
        <aside className="hidden md:flex w-[248px] shrink-0 flex-col border-r border-line bg-paper/70">
          <div className="px-5 pt-5 pb-4 flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-ink grid place-items-center">
              <svg viewBox="0 0 32 32" className="w-4 h-4">
                <path d="M16 6c-3 4-7 6-7 11a7 7 0 0 0 14 0c0-5-4-7-7-11z" fill="#E7B65A" />
              </svg>
            </div>
            <span className="font-serif text-[22px] leading-none">Bramblemoor</span>
          </div>
          <div className="px-4 space-y-2">
            <button
              onClick={() => setView("pem")}
              className="w-full h-10 rounded-xl bg-ink text-white text-[13.5px] font-medium inline-flex items-center justify-center gap-2"
            >
              <Icon name="plus" className="w-4 h-4" /> New errand
            </button>
            <div className="h-9 rounded-xl border border-line bg-white flex items-center gap-2 px-3 text-faint text-[13px]">
              <Icon name="search" className="w-4 h-4" /> Search the house
            </div>
          </div>
          <nav className="px-3 mt-4 space-y-0.5">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                className={`w-full flex items-center gap-3 px-3 h-10 rounded-xl text-[13.5px] transition ${
                  view === n.id ? "bg-white border border-line shadow-[0_1px_2px_rgba(0,0,0,0.03)]" : "hover:bg-white/60 border border-transparent"
                }`}
              >
                {n.icon}
                <span className="flex-1 text-left">{n.label}</span>
                {n.badge > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-cranberry text-white text-[11px] grid place-items-center">{n.badge}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="px-5 mt-6 font-mono text-[10.5px] tracking-[0.12em] text-muted">STAFF</div>
          <div className="px-3 mt-2 space-y-0.5">
            {STAFF.map((s) => (
              <div key={s.id} className="flex items-center gap-3 px-3 h-8 text-[13px] text-ink-2">
                <span className={`w-2 h-2 rounded-full ${stateColor(staff?.sprites[s.sprite])}`} />
                <span className="flex-1">{s.name}</span>
                <span className="text-[11.5px] text-faint">{s.role}</span>
              </div>
            ))}
          </div>
          <div className="mt-auto p-3">
            <div className="rounded-xl border border-line bg-white px-3 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-cream border border-line grid place-items-center font-serif">U</div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-medium">Upstairs</div>
                <div className="text-[11.5px] text-muted truncate">the Family</div>
              </div>
              <button onClick={reset} title="Start the evening again" className="text-muted hover:text-ink">
                <Icon name="reset" className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* main */}
        <main className="flex-1 min-w-0 flex flex-col">
          <header className="h-14 shrink-0 border-b border-line flex items-center gap-3 px-4 sm:px-5">
            <span className="md:hidden font-serif text-[20px]">Bramblemoor</span>
            <div className="hidden md:flex items-center gap-2 text-[14px] font-medium">
              {view === "morsel" ? <Avatar who="morsel" size={22} /> : view === "pem" ? <Avatar who="pem" size={22} /> : null}
              {title}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={reset}
                className="md:hidden h-8 px-2.5 rounded-lg border border-line text-muted"
                aria-label="Start the evening again"
              >
                <Icon name="reset" className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPanel((p) => !p)}
                className="hidden xl:grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:text-ink"
                aria-label="Toggle inspector"
              >
                <Icon name="panel" className="w-4 h-4" />
              </button>
            </div>
          </header>
          {/* mobile tabs */}
          <div className="md:hidden flex gap-1 p-2 border-b border-line bg-paper/70">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                className={`flex-1 h-9 rounded-lg text-[13px] inline-flex items-center justify-center gap-1.5 ${
                  view === n.id ? "bg-white border border-line" : "text-muted"
                }`}
              >
                {n.label}
                {n.badge > 0 && <span className="w-2 h-2 rounded-full bg-cranberry" />}
              </button>
            ))}
          </div>
          <div className="flex-1 min-h-0">
            {view === "pem" && <PemView st={st} send={send} />}
            {view === "morsel" && <MorselView st={st} why={why} confront={confront} openWindow={() => setView("window")} />}
            {view === "window" && <WindowView st={st} data={win} goMorsel={() => setView("morsel")} />}
          </div>
        </main>

        {/* inspector */}
        {panel && (
          <aside className="hidden xl:block w-[300px] shrink-0 border-l border-line bg-paper/60">
            <Inspector staff={staff} st={st} view={view} />
          </aside>
        )}
      </div>
    </div>
  );
}
