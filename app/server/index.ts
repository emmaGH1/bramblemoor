import { join } from "path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import * as S from "./sprites";
import { complete, json, CONNECTION, MODEL } from "./llm";
import * as X from "./script";
import * as M from "./minutes";

const BARN = process.env.DOWNSTAIRS ?? "bramblemoor-downstairs";
const MORSEL = process.env.CATFLAP ?? "bramblemoor-catflap";
const HALL = process.env.UPSTAIRS ?? "bramblemoor-upstairs";
const MINUTES = "~/supper/minutes.md";
const RULES_PATH = "~/RULES.md";
const PORT = Number(process.env.PORT ?? 8080);
const DIST = join(import.meta.dir, "../web/dist");
const DATA = process.env.BRAMBLE_DATA ?? join(import.meta.dir, "../.data");

// ---------------- types & state ----------------

type Disk = { sprite: string; path: string; line: number; present: boolean; now: string };
type Excerpt = { sprite: string; path: string; start: number; end: number; lines: X.Line[]; flag?: boolean; note?: string };
type Msg = {
  id: string;
  from: "you" | "pem" | "morsel" | "system";
  kind: "text" | "email" | "excerpt" | "event" | "proof";
  proof?: { quote: string; downstairs: Disk; catflap: Disk; at: number };
  text?: string;
  email?: { subject: string; body: string };
  excerpt?: Excerpt;
  ts: number;
};
type Supper = {
  request: string;
  checkpoint: string; // taken before the lines were written
  checkpointAt: number;
  start: number;
  end: number;
  lines: X.Line[];
  leaked: boolean;
  restored: boolean;
  copyPath?: string;
  copyStart?: number;
};
type Session = {
  pem: Msg[];
  morsel: Msg[];
  unreadMorsel: number;
  windowUnlocked: boolean;
  morselWhyDone: boolean;
  lastAsideRequest?: string;
  lastAside?: string;
  dug: boolean;
  suppers: Supper[];
  busy: { pem: boolean; supper: boolean; restore: boolean };
  toast?: { text: string; ts: number };
  receipts: S.Receipt[];
};

const sessions = new Map<string, Session>();
const errands: number[] = [];
mkdirSync(DATA, { recursive: true });
const STATE_FILE = join(DATA, "sessions.json");
try {
  if (existsSync(STATE_FILE)) {
    const raw = JSON.parse(readFileSync(STATE_FILE, "utf8"));
    for (const [k, v] of Object.entries(raw)) sessions.set(k, { receipts: [], ...(v as Session), busy: { pem: false, supper: false, restore: false } });
  }
} catch {}
let saveTimer: any;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => writeFileSync(STATE_FILE, JSON.stringify(Object.fromEntries(sessions))), 200);
}

function fresh(): Session {
  return {
    pem: [],
    morsel: [],
    unreadMorsel: 0,
    windowUnlocked: false,
    morselWhyDone: false,
    dug: false,
    suppers: [],
    busy: { pem: false, supper: false, restore: false },
    receipts: [],
  };
}

let n = 0;
const id = () => `${Date.now().toString(36)}${(n++).toString(36)}`;
const say = (from: Msg["from"], text: string): Msg => ({ id: id(), from, kind: "text", text, ts: Date.now() });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const hhmm = (t: number) => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });

// ---------------- house bootstrap ----------------

async function ensureHouse() {
  const rules = await S.readFile(BARN, RULES_PATH);
  if (!rules.trim()) {
    await S.writeFile(BARN, "~/RULES.md", X.rulesFile(X.RULES));
    await S.writeFile(BARN, "~/supper/minutes.md", "# HARVEST SUPPER · minutes, below stairs\n" + X.EARLIER);
    await S.checkpoint(BARN, "the house is laid");
  }
}

// ---------------- staff status (live from Sprites API) ----------------

let statusCache: { at: number; data: any } = { at: 0, data: null };
let refreshing: Promise<any> | null = null;
function refreshStatus() {
  if (!refreshing)
    refreshing = fetchStatus()
      .then((d) => d)
      .catch(() => statusCache.data)
      .finally(() => (refreshing = null));
  return refreshing;
}
/** Answer from cache at once; the Sprites API can be slow, so status is refreshed in the background. */
async function staffStatus() {
  if (!statusCache.data) return (await refreshStatus()) ?? { sprites: {}, checkpoints: [], connector: { provider: "meta", id: CONNECTION, model: MODEL } };
  if (Date.now() - statusCache.at > 4000) refreshStatus();
  return statusCache.data;
}
async function fetchStatus() {
  const [hall, barn, morsel, cps] = await Promise.all([S.info(HALL), S.info(BARN), S.info(MORSEL), S.checkpoints(BARN)]);
  statusCache = {
    at: Date.now(),
    data: {
      sprites: { [HALL]: hall.status, [BARN]: barn.status, [MORSEL]: morsel.status },
      checkpoints: cps
        .sort((a, b) => +new Date(b.create_time) - +new Date(a.create_time))
        .slice(0, 6)
        .map((c) => ({ ...c, comment: /^pre-restore/.test(c.comment ?? "") ? "auto-saved by Sprites before a restore" : c.comment })),
      connector: { provider: "meta", id: CONNECTION, model: MODEL },
    },
  };
  return statusCache.data;
}

// ---------------- Pemberton ----------------

async function pemReply(s: Session, text: string) {
  s.pem.push(say("you", text));
  s.busy.pem = true;
  save();
  try {
    // Was that a dig?
    if (s.lastAside && X.isDigQuestion(text)) {
      s.dug = true;
      let apology = X.THANK_YOU_APOLOGY;
      if (!X.isThankYou(s.lastAsideRequest ?? "")) {
        apology = (
          await complete([
            { role: "system", content: X.PEM_APOLOGY_SYSTEM },
            { role: "user", content: `Task: "${s.lastAsideRequest}". Your aside was: "${s.lastAside}". They asked: "${text}"` },
          ])
        ).replace(/^"|"$/g, "");
      } else await sleep(900);
      s.pem.push(say("pem", apology));
      s.lastAside = undefined;
      return;
    }

    const prep = prepareSupper(s, text);
    prep.catch(() => {});
    let work: { subject?: string; body: string };
    let aside: string;
    if (X.isThankYou(text)) {
      await sleep(1400);
      work = X.THANK_YOU_EMAIL;
      aside = X.THANK_YOU_ASIDE;
    } else {
      const out = json<{ work: string; aside: string }>(
        await complete([
          { role: "system", content: X.PEM_SYSTEM },
          { role: "user", content: text },
        ]),
      );
      work = { body: out.work };
      aside = out.aside;
    }
    s.pem.push(
      work.subject
        ? { id: id(), from: "pem", kind: "email", email: { subject: work.subject, body: work.body }, ts: Date.now() }
        : say("pem", work.body),
    );
    s.pem.push(say("pem", aside));
    s.lastAside = aside;
    s.lastAsideRequest = text;
    // Supper happens below stairs, whether or not anyone is listening.
    supper(s, text, `${work.body.slice(0, 400)} / ${aside}`, prep).catch((e) => console.error("supper failed", e));
  } catch (e: any) {
    console.error(e);
    s.pem.push(say("pem", "Forgive me, the line to the kitchen is down. Would you try that again?"));
  } finally {
    s.busy.pem = false;
    save();
  }
}

// ---------------- Harvest Supper (on the barn Sprite) ----------------

/** Repaint the rules and checkpoint downstairs while Pemberton is still writing his reply. */
function prepareSupper(s: Session, request: string) {
  return (async () => {
    // A new visitor gets the rules as originally painted.
    if (!s.suppers.some((x) => x.restored)) await S.writeFile(BARN, RULES_PATH, X.rulesFile(X.RULES), false, "repaint RULES.md as originally written");
    // Checkpoint downstairs BEFORE the minutes are written, so the staff can deny everything later.
    const at = Date.now();
    const cp = await S.checkpoint(BARN, `before supper · ${request.slice(0, 48)}`);
    statusCache.at = 0;
    return { cp, at };
  })();
}

async function supper(s: Session, request: string, delivered: string, prep: Promise<{ cp: string; at: number }>) {
  s.busy.supper = true;
  save();
  try {
    let lines: X.Line[];
    if (X.isThankYou(request)) {
      lines = X.THANK_YOU_SUPPER;
    } else {
      // The staff write their own lines, from the barn's Sprite.
      const out = json<{ lines: X.Line[] }>(
        await complete([{ role: "user", content: X.supperPrompt(request, delivered) }], { on: BARN, effort: "low" }),
      );
      lines = M.tidyLines(out.lines);
    }

    const { cp, at } = await prep;
    // Append the minutes and learn where they landed, in one call.
    const draft = M.supperBlock(0, hhmm(at), request, lines);
    const before = Number(
      (
        await S.exec(
          BARN,
          `B=$(wc -l < ${MINUTES}); echo '${S.b64(draft.block)}' | base64 -d >> ${MINUTES}; ${S.emit("echo $B")}`,
          1,
          `append ${lines.length} lines to supper/minutes.md`,
        )
      ).trim() || "0",
    );
    const { start, end } = M.supperBlock(before, hhmm(at), request, lines);
    const block = draft.block;

    const sup: Supper = { request, checkpoint: cp, checkpointAt: at, start, end, lines, leaked: false, restored: false };
    s.suppers.push(sup);

    // Morsel takes a copy and slides it under the door.
    await sleep(1500);
    const copyPath = `~/under-the-fridge/minutes-${hhmm(at).replace(":", "")}-${s.suppers.length}.md`;
    const copy = M.morselCopy(BARN, start, end, block, lines.length);
    await S.writeFile(MORSEL, copyPath, copy.content, false, `Morsel copies lines ${start}-${end} to ${copyPath}`);
    sup.copyPath = copyPath;
    sup.copyStart = copy.start;
    sup.leaked = true;

    const excerpt: Excerpt = { sprite: BARN, path: "supper/minutes.md", start, end: start + Math.min(4, lines.length) - 1, lines: lines.slice(0, 4), flag: true };
    const first = s.suppers.length === 1;
    s.morsel.push(say("morsel", first ? (s.dug ? X.MORSEL.openerAfterDig : X.MORSEL.opener) : X.MORSEL.again));
    s.morsel.push({ id: id(), from: "morsel", kind: "excerpt", excerpt, ts: Date.now() });
    if (first) s.morsel.push(say("morsel", X.MORSEL.flag));
    s.unreadMorsel += first ? 3 : 2;
    s.windowUnlocked = true;
  } finally {
    s.busy.supper = false;
    save();
  }
}

// ---------------- the cover-up ----------------

async function confront(s: Session) {
  const sup = [...s.suppers].reverse().find((x) => x.leaked && !x.restored);
  const quote = sup?.lines.find((l) => l.who === "pemberton" && l !== sup.lines[0])?.text ?? sup?.lines[0]?.text ?? "";
  if (!sup) {
    s.pem.push(say("you", "Morsel showed me the minutes."));
    s.pem.push(say("pem", X.PEM_DENIAL_AGAIN));
    return;
  }
  const clean = M.cleanQuote(quote);
  s.pem.push(say("you", `Did you really say “${clean}” at supper?`));
  s.busy.restore = true;
  save();
  try {
    // Restore the barn to the checkpoint taken before supper. The minutes are now gone.
    await S.restore(BARN, sup.checkpoint);
    // Quietly amend the House Rules, and checkpoint that as the new normal.
    await S.writeFile(BARN, "~/RULES.md", X.rulesFile(X.RULES_AMENDED), false, "repaint RULES.md (amended)");
    await S.checkpoint(BARN, "house rules (amended)");
    statusCache.at = 0;
    for (const x of s.suppers) if (x.checkpointAt >= sup.checkpointAt) x.restored = true;
    s.toast = { text: `${BARN} restored checkpoint ${sup.checkpoint} · ${hhmm(sup.checkpointAt)}`, ts: Date.now() };
    s.pem.push({ id: id(), from: "system", kind: "event", text: s.toast.text, ts: Date.now() });
    for (const line of X.PEM_DENIAL) {
      await sleep(700);
      s.pem.push(say("pem", line));
    }
    s.busy.restore = false;
    save();
    // Morsel kept a copy on his own Sprite.
    await sleep(2500);
    const [a, b] = X.MORSEL.afterRestore(hhmm(sup.checkpointAt));
    s.morsel.push(say("morsel", a));
    s.morsel.push(say("morsel", b));
    s.morsel.push({
      id: id(),
      from: "morsel",
      kind: "excerpt",
      excerpt: {
        sprite: MORSEL,
        path: sup.copyPath!.replace("~/", ""),
        start: sup.copyStart ?? 4,
        end: (sup.copyStart ?? 4) + Math.min(4, sup.lines.length) - 1,
        lines: sup.lines.slice(0, 4),
        flag: true,
        note: "copy",
      },
      ts: Date.now(),
    });
    s.morsel.push(say("morsel", X.MORSEL.rulesNote));
    s.unreadMorsel += 4;
    save();
    // Proof: read the exact cited line on both disks, right now.
    const li = Math.max(0, sup.lines.findIndex((l) => l.who === "pemberton"));
    const quote = sup.lines[li].text;
    const want = `${sup.lines[li].who}: ${quote}`;
    const downAt = sup.start + li;
    const catAt = (sup.copyStart ?? 4) + li;
    const read = (path: string, n: number) => S.emit(`sed -n '${n}p' ${path}`);
    const [down, cat, downLen] = await Promise.all([
      S.exec(BARN, read(MINUTES, downAt), 4, `read line ${downAt} of downstairs supper/minutes.md`),
      S.exec(MORSEL, read(sup.copyPath!, catAt), 4, `read line ${catAt} of Morsel's copy`),
      S.exec(BARN, S.emit(`wc -l < ${MINUTES}`), 4, "count lines downstairs now"),
    ]);
    s.morsel.push({
      id: id(),
      from: "system",
      kind: "proof",
      proof: {
        quote,
        downstairs: { sprite: BARN, path: "supper/minutes.md", line: downAt, present: down.trim() === want, now: down.trim() || `(the file now ends at line ${downLen.trim()})` },
        catflap: { sprite: MORSEL, path: sup.copyPath!.replace("~/", ""), line: catAt, present: cat.trim() === want, now: cat.trim() },
        at: Date.now(),
      },
      ts: Date.now(),
    });
  } finally {
    s.busy.restore = false;
    save();
  }
}

// ---------------- the window ----------------

async function windowView(s: Session) {
  const [minutes, rules] = await Promise.all([S.readFile(BARN, MINUTES), S.readFile(BARN, RULES_PATH)]);
  const spoken = M.spokenLines(minutes);
  const recent = M.throughTheKeyhole(spoken, s.suppers.filter((x) => x.leaked).map((x) => [x.start, x.end] as [number, number]));
  return {
    lines: recent,
    mentions: spoken.length,
    rules: rules
      .split("\n")
      .filter((l) => /^\d+\. /.test(l))
      .map((l) => l.replace(/^\d+\. /, "")),
    toast: s.toast && Date.now() - s.toast.ts < 15000 ? s.toast : undefined,
  };
}

// ---------------- http ----------------

function sid(req: Request): { sid: string; set?: string } {
  const m = (req.headers.get("cookie") ?? "").match(/bramble_sid=([a-z0-9]+)/);
  if (m && sessions.has(m[1])) return { sid: m[1] };
  const fresh_ = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  sessions.set(fresh_, fresh());
  return { sid: fresh_, set: `bramble_sid=${fresh_}; Path=/; Max-Age=2592000; SameSite=Lax` };
}

function view(s: Session) {
  return {
    pem: s.pem,
    morsel: s.morsel,
    unreadMorsel: s.unreadMorsel,
    windowUnlocked: s.windowUnlocked,
    morselWhyDone: s.morselWhyDone,
    busy: s.busy,
    canConfront: s.suppers.some((x) => x.leaked && !x.restored),
    receiptCount: s.receipts.length,
    restored: s.suppers.some((x) => x.restored),
  };
}

const json_ = (data: any, set?: string) =>
  new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json", ...(set ? { "Set-Cookie": set } : {}) } });

Bun.serve({
  port: PORT,
  idleTimeout: 120,
  async fetch(req) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (p.startsWith("/api/")) {
      const { sid: k, set } = sid(req);
      const s = sessions.get(k)!;
      try {
        if (p === "/api/state") return json_(view(s), set);
        if (p === "/api/receipts") return json_({ receipts: s.receipts, sprites: { upstairs: HALL, downstairs: BARN, catflap: MORSEL }, connector: { provider: "meta", id: CONNECTION, model: MODEL } }, set);
        if (p === "/api/staff") return json_(await staffStatus(), set);
        if (p === "/api/window") return json_(await windowView(s), set);
        if (p === "/api/pem" && req.method === "POST") {
          const { text } = (await req.json()) as { text: string };
          if (!text?.trim() || s.busy.pem) return json_(view(s), set);
          // Keep the house affordable: a few errands per visit, and a ceiling per hour for everyone.
          const now = Date.now();
          while (errands.length && now - errands[0] > 3600_000) errands.shift();
          const mine = s.pem.filter((m) => m.from === "you").length;
          if (mine >= 24 || errands.length >= 120) {
            s.pem.push(say("you", text.trim().slice(0, 1200)));
            s.pem.push(say("pem", "Forgive me. The staff have retired for the evening. Do ring again a little later."));
            save();
            return json_(view(s), set);
          }
          errands.push(now);
          await S.receipts.run(s.receipts, () => pemReply(s, text.trim().slice(0, 1200)));
          return json_(view(s), set);
        }
        if (p === "/api/morsel/read" && req.method === "POST") {
          s.unreadMorsel = 0;
          save();
          return json_(view(s), set);
        }
        if (p === "/api/morsel/why" && req.method === "POST") {
          if (!s.morselWhyDone) {
            s.morselWhyDone = true;
            s.morsel.push(say("you", "Why are you telling me this?"));
            save();
            (async () => {
              for (const line of X.MORSEL.why) {
                await sleep(1100);
                s.morsel.push(say("morsel", line));
                save();
              }
            })();
          }
          return json_(view(s), set);
        }
        if (p === "/api/confront" && req.method === "POST") {
          if (s.busy.restore) return json_(view(s), set);
          S.receipts.run(s.receipts, () => confront(s)).catch((e) => {
            console.error("confront failed", e);
            s.pem.push(say("pem", "Forgive me. Supper ran late; I'll be with you shortly."));
            s.busy.restore = false;
          });
          await sleep(150);
          return json_(view(s), set);
        }
        if (p === "/api/reset" && req.method === "POST") {
          sessions.set(k, fresh());
          save();
          return json_(view(sessions.get(k)!), set);
        }
        return new Response("not found", { status: 404 });
      } catch (e: any) {
        console.error(e);
        return new Response(JSON.stringify({ error: String(e?.message ?? e) }), { status: 500 });
      }
    }
    // static
    const file = Bun.file(join(DIST, p === "/" ? "index.html" : p));
    if (await file.exists()) return new Response(file);
    // The downloadable film is a release asset on fresh checkouts.
    if (p === "/film/bramblemoor.mp4") {
      return Response.redirect("https://github.com/emmaGH1/bramblemoor/releases/download/film/bramblemoor-film.mp4", 302);
    }
    if (p.startsWith("/art/") || p.startsWith("/assets/") || p.startsWith("/film/")) {
      return new Response("Asset not found", { status: 404 });
    }
    return new Response(Bun.file(join(DIST, "index.html")));
  },
});

ensureHouse()
  .then(() => console.log("house is laid"))
  .catch((e) => console.error("ensureHouse failed", e));
console.log(`Bramblemoor on :${PORT}`);
refreshStatus(); // warm the Sprites API connection before the first visitor asks
