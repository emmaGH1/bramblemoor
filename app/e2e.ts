// End-to-end check against the deployed house: ring, leak, confront, then read both disks.
// Usage: bun e2e.ts [url] [request]   Writes ../docs/evidence/e2e-<timestamp>.json
import { mkdirSync, writeFileSync } from "fs";
const URL_ = process.argv[2] ?? "https://bramblemoor-upstairs-b6zs2.sprites.app";
const REQUEST = process.argv[3] ?? "Write a two-line out-of-office reply for while I'm at a spa.";
let cookie = "";
async function call(path: string, body?: any) {
  const r = await fetch(URL_ + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const set = r.headers.get("set-cookie");
  if (set) cookie = set.split(";")[0];
  return r.json() as any;
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until<T>(what: string, fn: () => Promise<T | undefined>, ms = 150000): Promise<T> {
  const t = Date.now();
  while (Date.now() - t < ms) { const v = await fn(); if (v) return v; await sleep(2000); }
  throw new Error("timed out waiting for " + what);
}
const ok = (c: boolean, m: string) => { console.log(c ? "✓" : "✗", m); if (!c) process.exitCode = 1; };
const t0 = Date.now();
await call("/api/state");
const s1 = await call("/api/pem", { text: REQUEST });
const reply = s1.pem.filter((m: any) => m.from === "pem").map((m: any) => m.text).join(" / ");
ok(s1.pem.length >= 3, `Pemberton replied: ${reply}`);
const leak = await until("Morsel's leak", async () => (await call("/api/state")).morsel.find((m: any) => m.kind === "excerpt"));
ok(!!leak, `Morsel leaked ${leak.excerpt.sprite}:${leak.excerpt.path} lines ${leak.excerpt.start}-${leak.excerpt.end}`);
const win1 = await call("/api/window");
const shown = win1.lines.filter((l: any) => l.text).length;
ok(shown > 0, `keyhole shows ${shown} leaked line(s), ${win1.lines.length - shown} redacted, ${win1.mentions} lines about you`);
await call("/api/confront", {});
const proof = await until("the both-disks proof", async () => (await call("/api/state")).morsel.find((m: any) => m.kind === "proof"));
ok(!proof.proof.downstairs.present, `downstairs line ${proof.proof.downstairs.line} no longer has: "${proof.proof.quote}" (now: ${proof.proof.downstairs.now})`);
ok(proof.proof.catflap.present, `Morsel's copy still has it at line ${proof.proof.catflap.line}`);
const win2 = await call("/api/window");
ok(win2.mentions < win1.mentions, `lines about you: ${win1.mentions} → ${win2.mentions}`);
ok(win2.rules.some((r: string) => /more equal/.test(r)), "House Rules amended");
const { receipts } = await call("/api/receipts");
const restore = receipts.find((r: any) => r.target.endsWith("/restore"));
ok(!!restore, `restore receipt: ${restore?.target} → ${restore?.result} in ${restore?.ms} ms`);
const out = { url: URL_, request: REQUEST, at: new Date().toISOString(), seconds: Math.round((Date.now() - t0) / 1000), reply, leak: leak.excerpt, proof: proof.proof, mentions: [win1.mentions, win2.mentions], rules: win2.rules, receipts };
mkdirSync("../docs/evidence", { recursive: true });
const f = `../docs/evidence/e2e-${out.at.replace(/[:.]/g, "-")}.json`;
writeFileSync(f, JSON.stringify(out, null, 2));
console.log(`${process.exitCode ? "FAILED" : "PASSED"} in ${out.seconds}s → ${f}`);
