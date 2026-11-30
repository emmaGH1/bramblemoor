// Thin client for the Sprites API: status, exec, checkpoints, restore.
import { AsyncLocalStorage } from "node:async_hooks";
const API = "https://api.sprites.dev/v1";

/** Every real call a visit causes is written to that visit's receipts. */
export type Receipt = { at: string; ms: number; method: string; target: string; status: number; what: string; result?: string };
export const receipts = new AsyncLocalStorage<Receipt[]>();
export function record(r: Receipt) {
  const list = receipts.getStore();
  if (!list) return;
  list.push(r);
  if (list.length > 300) list.splice(0, list.length - 300);
}

function token(): string {
  const t = process.env.SPRITES_TOKEN;
  if (t) return t.trim();
  const home = process.env.HOME ?? "";
  const f = Bun.file(`${home}/.config/sprites/token`);
  // Bun.file().text() is async; read synchronously via fs.
  return require("fs").readFileSync(f.name!, "utf8").trim();
}

async function api(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  return res;
}

export type SpriteInfo = { name: string; status: string; url?: string };

export async function info(name: string): Promise<SpriteInfo> {
  const r = await api(`/sprites/${name}`);
  if (!r.ok) return { name, status: "unknown" };
  const j: any = await r.json();
  const d = j.data ?? j;
  return { name, status: d.status ?? "unknown", url: d.url };
}

const START = "<<<BRAMBLE>>>";
const END = "<<<END>>>";

/** Run a shell script on a Sprite. Returns stdout printed between markers by `emit`. */
export async function exec(name: string, script: string, tries = 4, what = "exec", silent = false): Promise<string> {
  for (let i = 0; ; i++) {
    try {
      const t0 = performance.now();
      const out = await execOnce(name, script);
      if (!silent) record({ at: new Date().toISOString(), ms: Math.round(performance.now() - t0), method: "POST", target: `/v1/sprites/${name}/exec`, status: 200, what });
      return out;
    } catch (e) {
      if (i >= tries - 1) throw e;
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
}

async function execOnce(name: string, script: string): Promise<string> {
  const wrapped = `${script}`;
  const qs = new URLSearchParams();
  qs.append("cmd", "sh");
  qs.append("cmd", "-c");
  qs.append("cmd", wrapped);
  const r = await api(`/sprites/${name}/exec?${qs.toString()}`, { method: "POST" });
  const buf = new Uint8Array(await r.arrayBuffer());
  const text = new TextDecoder().decode(buf);
  const a = text.indexOf(START);
  const b = text.indexOf(END, a + START.length);
  if (a === -1 || b === -1) {
    throw new Error(`exec on ${name} returned no payload (${r.status}): ${text.replace(/[\x00-\x08]/g, "").slice(0, 300)}`);
  }
  const b64 = text.slice(a + START.length, b).replace(/[^A-Za-z0-9+/=]/g, "");
  return Buffer.from(b64, "base64").toString("utf8");
}

/** Shell fragment that prints a command's stdout base64-encoded between markers. */
export const emit = (cmd: string) => `printf '%s' '${START}'; (${cmd}) 2>/dev/null | base64 -w0; printf '%s' '${END}'`;

export const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");

export async function readFile(name: string, path: string, what = `read ${path}`): Promise<string> {
  return exec(name, emit(`cat ${path} 2>/dev/null || true`), 4, what);
}

export async function writeFile(name: string, path: string, content: string, append = false, what?: string): Promise<void> {
  const dir = path.replace(/\/[^/]+$/, "");
  await exec(name, `mkdir -p ${dir}; echo '${b64(content)}' | base64 -d ${append ? ">>" : ">"} ${path}; ${emit("echo ok")}`, 4, what ?? `${append ? "append to" : "write"} ${path}`);
}

export type Checkpoint = { id: string; create_time: string; comment?: string };

export async function checkpoints(name: string): Promise<Checkpoint[]> {
  const r = await api(`/sprites/${name}/checkpoints`);
  if (!r.ok) return [];
  const j: any = await r.json();
  return (Array.isArray(j) ? j : j.data ?? []).filter((c: Checkpoint) => c.id !== "Current");
}

export async function checkpoint(name: string, comment: string): Promise<string> {
  for (let i = 0; ; i++) {
    try {
      return await checkpointOnce(name, comment);
    } catch (e) {
      if (i >= 3) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
}

async function checkpointOnce(name: string, comment: string): Promise<string> {
  const t0 = performance.now();
  const r = await api(`/sprites/${name}/checkpoint`, { method: "POST", body: JSON.stringify({ comment }) });
  const text = await r.text();
  const m = text.match(/Checkpoint (v\d+) created/);
  if (!m) throw new Error(`checkpoint failed: ${text.slice(-300)}`);
  record({ at: new Date().toISOString(), ms: Math.round(performance.now() - t0), method: "POST", target: `/v1/sprites/${name}/checkpoint`, status: r.status, what: `checkpoint "${comment}"`, result: `Checkpoint ${m[1]} created` });
  return m[1];
}

export async function restore(name: string, id: string): Promise<void> {
  const t0 = performance.now();
  const r = await api(`/sprites/${name}/checkpoints/${id}/restore`, { method: "POST" });
  const text = await r.text();
  if (!/complete/i.test(text)) throw new Error(`restore failed: ${text.slice(-300)}`);
  record({ at: new Date().toISOString(), ms: Math.round(performance.now() - t0), method: "POST", target: `/v1/sprites/${name}/checkpoints/${id}/restore`, status: r.status, what: `restore checkpoint ${id}`, result: (text.match(/"data":"(Restore[^"]*)"/)?.[1]) ?? "Restore complete" });
}
