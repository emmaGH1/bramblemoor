// Muse Spark through the Sprites Meta connector. The Meta key lives in the gateway, never here.
import { exec, emit, b64, record } from "./sprites";

export const CONNECTION = process.env.META_CONNECTION ?? "MZtvvdEKco676JxfnKv4Pw";
export const MODEL = process.env.META_MODEL ?? "muse-spark-1.3";
export const GATEWAY = `https://api.sprites.dev/v1/gateway/meta/${CONNECTION}/v1/chat/completions`;
const ON_SPRITE = process.env.BRAMBLE_ON_SPRITE === "1";
const HALL = process.env.UPSTAIRS ?? "bramblemoor-upstairs";

export type Msg = { role: "system" | "user" | "assistant"; content: string };

function extract(raw: string): string {
  const j = JSON.parse(raw);
  const c = j?.choices?.[0]?.message?.content;
  if (typeof c !== "string" || !c.trim()) throw new Error(`empty completion: ${raw.slice(0, 300)}`);
  return c.trim();
}

/** Ask Muse Spark. `on` picks which Sprite places the call (the agent who is speaking). */
export async function complete(messages: Msg[], opts: { on?: string; maxTokens?: number; effort?: "minimal" | "low" | "medium" } = {}): Promise<string> {
  const body = JSON.stringify({ model: MODEL, max_tokens: opts.maxTokens ?? 4000, reasoning_effort: opts.effort ?? "minimal", messages });
  const on = opts.on ?? HALL;
  const t0 = performance.now();
  let raw: string;
  if (ON_SPRITE && on === HALL) {
    const r = await fetch(GATEWAY, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    raw = await r.text();
  } else {
    // Run the call on the speaking agent's own Sprite.
    raw = await exec(
      on,
      emit(`echo '${b64(body)}' | base64 -d | curl -s -X POST '${GATEWAY}' -H 'Content-Type: application/json' --data-binary @-`),
      4,
      `curl the Meta connector from ${on}`,
      true,
    );
  }
  const out = extract(raw);
  let usage = "";
  try {
    const u = JSON.parse(raw).usage;
    usage = `${u.prompt_tokens} in / ${u.completion_tokens} out`;
  } catch {}
  record({ at: new Date().toISOString(), ms: Math.round(performance.now() - t0), method: "POST", target: `gateway/meta/${CONNECTION}/v1/chat/completions`, status: 200, what: `${MODEL} via ${on} (Meta connector)`, result: usage });
  return out;
}

/** Pull the first JSON object out of a model reply. */
export function json<T>(text: string): T {
  const s = text.replace(/```(?:json)?/g, "");
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  return JSON.parse(s.slice(a, b + 1)) as T;
}
