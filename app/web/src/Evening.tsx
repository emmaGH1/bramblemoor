import { useEffect, useState } from "react";
import { Flag, Logo, NAME, Portrait, SPRITES, type StaffId } from "./brand";

type Receipt = { at: string; ms: number; method: string; target: string; status: number; what: string; result?: string };
type Disk = { sprite: string; path: string; line: number; present: boolean; now: string };
type Evening = {
  url: string;
  request: string;
  at: string;
  seconds: number;
  reply: string;
  leak: { sprite: string; path: string; start: number; end: number; lines: { who: string; text: string }[] };
  proof: { quote: string; downstairs: Disk; catflap: Disk };
  mentions: [number, number];
  rules: string[];
  receipts: Receipt[];
};

const REPO = "https://github.com/emmaGH1/bramblemoor";
const go = (path: string) => {
  history.pushState({}, "", path);
  dispatchEvent(new PopStateEvent("popstate"));
};
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" });

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="grid md:grid-cols-[160px_1fr] gap-3 md:gap-10 py-10 border-t border-line">
      <div>
        <div className="w-12 h-12 rounded-full border-2 border-ink bg-mustard grid place-items-center font-serif font-semibold text-[18px]">{n}</div>
        <div className="font-serif font-medium text-[26px] leading-tight mt-3">{title}</div>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Receipt({ r }: { r?: Receipt }) {
  if (!r) return null;
  return (
    <div className="mt-3 inline-flex flex-wrap items-center gap-x-3 gap-y-1 sketch-soft bg-card px-3 py-2 font-mono text-[11.5px] text-ink-2">
      <span className={/restore/.test(r.target) ? "text-oxblood" : "text-baize"}>{r.method}</span>
      <span className="break-all">{r.target}</span>
      <span className="text-muted">
        {r.ms} ms{r.result ? ` → ${r.result}` : ""}
      </span>
    </div>
  );
}

export default function EveningPage() {
  const [e, setE] = useState<Evening | null>(null);
  useEffect(() => {
    fetch("/evening.json")
      .then((r) => r.json())
      .then(setE)
      .catch(() => {});
  }, []);
  if (!e) return <div className="paper min-h-full" />;
  const find = (re: RegExp) => e.receipts.find((r) => re.test(r.what) || re.test(r.target));
  const [work, aside] = e.reply.split(" / ");
  return (
    <div className="paper min-h-full">
      <div className="max-w-[1020px] mx-auto px-5 sm:px-8">
        <nav className="flex items-center justify-between py-6">
          <a href="/" onClick={(ev) => (ev.preventDefault(), go("/"))}>
            <Logo />
          </a>
          <button onClick={() => go("/house")} className="h-11 px-5 btn bg-cranberry text-white font-semibold text-[15px] inline-flex items-center gap-2">
            Ring for staff →
          </button>
        </nav>

        <header className="pt-8 pb-10">
          <div className="font-mono text-[11px] tracking-[0.16em] text-muted">
            A RECORDED EVENING · {new Date(e.at).toUTCString().replace(" GMT", " UTC")}
          </div>
          <h1 className="font-serif font-medium text-[44px] sm:text-[64px] leading-[1] tracking-[-0.015em] mt-4 max-w-[860px]">
            One real errand, followed <span className="serif-italic">all the way down.</span>
          </h1>
          <p className="text-ink-2 text-[16px] leading-relaxed mt-5 max-w-[680px]">
            Everything below was produced by the live house in {e.seconds} seconds and saved verbatim by{" "}
            <a className="underline" href={`${REPO}/blob/main/app/e2e.ts`}>
              app/e2e.ts
            </a>
            . Nothing is staged; the raw record is{" "}
            <a className="underline" href="/evening.json">
              here
            </a>
            .
          </p>
        </header>

        <Section n="I" title="The errand">
          <div className="flex justify-end">
            <div className="max-w-[80%] sketch-soft bg-peri-soft px-4 py-2.5 text-[15px]">{e.request}</div>
          </div>
          <div className="flex gap-3.5 mt-5">
            <Portrait id="pemberton" size={38} />
            <div className="flex-1 min-w-0">
              <div className="bg-card sketch p-5 text-[14.5px] leading-[1.7] text-ink-2 whitespace-pre-wrap">{work}</div>
              <div className="text-[16px] mt-4">{aside}</div>
              <Receipt r={find(/via bramblemoor-upstairs/)} />
            </div>
          </div>
        </Section>

        <Section n="II" title="Supper, below stairs">
          <p className="text-ink-2 text-[15px] mb-4">
            Written by Muse Spark from <span className="font-mono text-[13px]">{SPRITES.downstairs}</span> through the Meta connector, then
            appended to the minutes. Morsel slid these lines under the door.
          </p>
          <div className="bg-card sketch overflow-hidden">
            <div className="px-4 py-2.5 border-b border-line font-mono text-[11.5px] text-muted bg-paper-2/60">
              {e.leak.sprite} · {e.leak.path} · lines {e.leak.start}–{e.leak.end}
            </div>
            <div className="p-4 space-y-3">
              {e.leak.lines.map((l, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="font-mono text-[12px] text-faint w-6 text-right pt-2">{e.leak.start + i}</span>
                  <Portrait id={(l.who in NAME ? l.who : "pemberton") as StaffId} size={30} />
                  <div className="pt-1">
                    <div className="font-mono text-[10px] tracking-[0.12em] text-muted uppercase">{NAME[l.who] ?? l.who}</div>
                    <div className="text-[15.5px] leading-snug">{l.text}</div>
                  </div>
                </div>
              ))}
              <Flag className="ml-2" />
            </div>
          </div>
          <Receipt r={find(/via bramblemoor-downstairs/)} />
          <br />
          <Receipt r={find(/^checkpoint "before supper/)} />
        </Section>

        <Section n="III" title="The cover-up">
          <p className="text-ink-2 text-[15px]">
            Confronted, the staff restored the downstairs Sprite to the checkpoint taken before supper, then repainted the House Rules.
            Lines about you tonight: {e.mentions[0]} → {e.mentions[1]}.
          </p>
          <Receipt r={find(/\/restore$/)} />
          <div className="mt-5 sketch bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-line">
              <div className="font-mono text-[10.5px] tracking-[0.14em] text-muted">BOTH DISKS, READ AFTER THE RESTORE · THE CITED LINE</div>
              <div className="text-[14px] mt-1.5">"{e.proof.quote}"</div>
            </div>
            <div className="grid sm:grid-cols-2 sm:divide-x divide-line">
              {[
                ["DOWNSTAIRS", e.proof.downstairs],
                ["THE CAT FLAP", e.proof.catflap],
              ].map(([t, d]) => {
                const disk = d as Disk;
                return (
                  <div key={t as string} className={`p-4 ${disk.present ? "bg-[#dcebdf]" : "bg-cranberry-soft"}`}>
                    <div className="font-mono text-[10px] tracking-[0.14em] text-muted">{t as string}</div>
                    <div className="font-mono text-[11.5px] text-ink-2 mt-1 break-all">
                      {disk.sprite}:~/{disk.path}
                    </div>
                    <div className={`font-serif text-[28px] leading-none mt-3 ${disk.present ? "text-baize" : "text-oxblood"}`}>
                      line {disk.line}: {disk.present ? "still there" : "gone"}
                    </div>
                    {!disk.present && <div className="font-mono text-[11px] text-ink-2 mt-1.5">now reads: {disk.now}</div>}
                  </div>
                );
              })}
            </div>
          </div>
          <ol className="mt-6 font-serif text-[19px] leading-snug space-y-1">
            {e.rules.map((r, i) => (
              <li key={i}>
                <span className="text-muted mr-2">{i + 1}.</span>
                {r.split(/(\*[^*]+\*)/).map((p, j) =>
                  p.startsWith("*") ? (
                    <em key={j} className="text-oxblood">
                      {p.slice(1, -1)}
                    </em>
                  ) : (
                    <span key={j}>{p}</span>
                  ),
                )}
              </li>
            ))}
          </ol>
        </Section>

        <Section n="IV" title="Every call">
          <div className="sketch-soft bg-card divide-y divide-line overflow-hidden">
            {e.receipts.map((r, i) => (
              <div key={i} className="px-4 py-2.5 grid sm:grid-cols-[86px_1fr_auto] gap-x-4 gap-y-0.5 items-baseline">
                <span className="font-mono text-[11px] text-muted">{time(r.at)}</span>
                <span className="text-[13.5px]">
                  {r.what}
                  <span className="block font-mono text-[10.5px] text-ink-2 break-all">
                    {r.method} {r.target}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-muted sm:text-right">
                  {r.ms} ms{r.result ? ` · ${r.result}` : ""}
                </span>
              </div>
            ))}
          </div>
        </Section>

        <footer className="border-t border-line py-12 text-center">
          <img src="/art/egg.webp" alt="" className="w-[220px] mx-auto mb-2" />
          <div className="font-serif font-medium text-[40px] leading-tight">
            Now try your <span className="serif-italic">own.</span>
          </div>
          <button onClick={() => go("/house")} className="mt-6 h-12 px-6 btn bg-cranberry text-white font-semibold text-[16px] inline-flex items-center gap-2.5">
            Ring for staff →
          </button>
        </footer>
      </div>
    </div>
  );
}
