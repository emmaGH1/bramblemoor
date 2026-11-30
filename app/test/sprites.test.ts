import { afterEach, describe, expect, test } from "bun:test";
import * as S from "../server/sprites";

process.env.SPRITES_TOKEN = "test-token";
const realFetch = globalThis.fetch;
afterEach(() => (globalThis.fetch = realFetch));

// The exec endpoint streams frames: 0x01 stdout, 0x02 stderr, 0x03 exit code.
function frames(stdout: string, stderr = "") {
  const enc = new TextEncoder();
  return new Uint8Array([2, ...enc.encode(stderr), 1, ...enc.encode(stdout), 3, 0]);
}

describe("Sprites exec", () => {
  test("decodes the payload between markers, ignoring stderr and frame bytes", async () => {
    const payload = Buffer.from("pemberton: hello\nline two").toString("base64");
    globalThis.fetch = (async () => new Response(frames(`<<<BRAMBLE>>>${payload}<<<END>>>`, "noise"))) as any;
    expect(await S.exec("bramblemoor-downstairs", S.emit("cat x"))).toBe("pemberton: hello\nline two");
  });

  test("retries a 502 while a Sprite wakes, then succeeds", async () => {
    let n = 0;
    const payload = Buffer.from("ok").toString("base64");
    globalThis.fetch = (async () => (++n < 3 ? new Response("", { status: 502 }) : new Response(frames(`<<<BRAMBLE>>>${payload}<<<END>>>`)))) as any;
    expect(await S.exec("bramblemoor-downstairs", "true")).toBe("ok");
    expect(n).toBe(3);
  });

  test("records a receipt for every call made inside a visit", async () => {
    const payload = Buffer.from("ok").toString("base64");
    globalThis.fetch = (async () => new Response(frames(`<<<BRAMBLE>>>${payload}<<<END>>>`))) as any;
    const list: S.Receipt[] = [];
    await S.receipts.run(list, () => S.writeFile("bramblemoor-downstairs", "~/supper/minutes.md", "x", true, "append 1 line"));
    expect(list.length).toBe(1);
    expect(list[0].target).toBe("/v1/sprites/bramblemoor-downstairs/exec");
    expect(list[0].what).toBe("append 1 line");
  });
});

describe("checkpoints", () => {
  test("parses the new checkpoint id from the stream", async () => {
    globalThis.fetch = (async () =>
      new Response('{"type":"info","data":"Creating"}\n{"type":"complete","data":"Checkpoint v7 created successfully"}\n')) as any;
    const list: S.Receipt[] = [];
    const id = await S.receipts.run(list, () => S.checkpoint("bramblemoor-downstairs", "before supper"));
    expect(id).toBe("v7");
    expect(list[0].result).toBe("Checkpoint v7 created");
  });

  test("restore succeeds only when the stream says complete", async () => {
    globalThis.fetch = (async () => new Response('{"type":"complete","data":"Restore from v7 complete"}')) as any;
    await S.restore("bramblemoor-downstairs", "v7");
    globalThis.fetch = (async () => new Response('{"type":"error","data":"nope"}')) as any;
    await expect(S.restore("bramblemoor-downstairs", "v7")).rejects.toThrow("restore failed");
  });
});
