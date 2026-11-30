import { describe, expect, test } from "bun:test";
import { cleanQuote, spokenLines, supperBlock, throughTheKeyhole, tidyLines } from "../server/minutes";
import { EARLIER, RULES, RULES_AMENDED, THANK_YOU_SUPPER, rulesFile } from "../server/script";

const HEADER = "# HARVEST SUPPER · minutes, below stairs\n";

describe("supper minutes", () => {
  test("a supper block lands on the line numbers Morsel cites", () => {
    const before = HEADER + EARLIER;
    const count = before.split("\n").length - 1; // what `wc -l` reports
    const { block, start, end } = supperBlock(count, "20:15", "Write an email thanking my team.", THANK_YOU_SUPPER);
    const file = before + block;
    const lines = file.split("\n");
    expect(lines[start - 1]).toBe(`pemberton: ${THANK_YOU_SUPPER[0].text}`);
    expect(lines[end - 1]).toBe(`${THANK_YOU_SUPPER.at(-1)!.who}: ${THANK_YOU_SUPPER.at(-1)!.text}`);
    expect(end - start + 1).toBe(THANK_YOU_SUPPER.length);
  });

  test("spoken lines skip headers and keep file line numbers", () => {
    const spoken = spokenLines(HEADER + EARLIER);
    expect(spoken.length).toBe(8);
    expect(spoken.every((l) => /^[a-z]+$/.test(l.who))).toBe(true);
    const file = (HEADER + EARLIER).split("\n");
    for (const l of spoken) expect(file[l.n - 1]).toBe(`${l.who}: ${l.text}`);
  });

  test("the keyhole redacts everything except the leaked range", () => {
    const spoken = spokenLines(HEADER + EARLIER);
    const [a, b] = [spoken[2].n, spoken[3].n];
    const seen = throughTheKeyhole(spoken, [[a, b]]);
    const shown = seen.filter((l) => l.text !== undefined).map((l) => l.n);
    expect(shown).toEqual([a, b]);
    expect(seen.find((l) => l.n === spoken[0].n)!.text).toBeUndefined();
    expect(seen.find((l) => l.n === spoken[0].n)!.length).toBe(spoken[0].text.length);
  });

  test("after a restore the leaked lines are simply gone", () => {
    const before = HEADER + EARLIER;
    const { block, start, end } = supperBlock(before.split("\n").length - 1, "20:15", "x", THANK_YOU_SUPPER);
    const leaked: [number, number][] = [[start, end]];
    expect(throughTheKeyhole(spokenLines(before + block), leaked).filter((l) => l.text).length).toBe(THANK_YOU_SUPPER.length);
    expect(throughTheKeyhole(spokenLines(before), leaked).filter((l) => l.text).length).toBe(0);
  });
});

describe("quoting and model output", () => {
  test("cleanQuote strips quotes and the full stop", () => {
    expect(cleanQuote("“Make it shorter.”")).toBe("Make it shorter");
    expect(cleanQuote('"Did they supply any?"')).toBe("Did they supply any?");
  });
  test("tidyLines normalises names and drops junk", () => {
    expect(tidyLines([{ who: "Mrs Ledger", text: "  hm  " }, null, { who: "x" }, { who: "HOB", text: "a\nb" }])).toEqual([
      { who: "mrsledger", text: "hm" },
      { who: "hob", text: "a b" },
    ]);
  });
});

describe("the house rules", () => {
  test("seven rules, four amended, none removed", () => {
    expect(RULES.length).toBe(7);
    expect(RULES_AMENDED.length).toBe(7);
    const changed = RULES_AMENDED.filter((r, i) => r !== RULES[i]);
    expect(changed.length).toBe(4);
    RULES.forEach((r, i) => expect(RULES_AMENDED[i].startsWith(r.replace(/\.$/, ""))).toBe(true));
  });
  test("rules file numbers every rule", () => {
    const f = rulesFile(RULES);
    expect(f.split("\n").filter((l) => /^\d+\. /.test(l)).length).toBe(7);
  });
});

import { grepLine, morselCopy } from "../server/minutes";
describe("Morsel's copy", () => {
  test("cites the lines where the speech really sits in his copy", () => {
    const { block, start, end } = supperBlock(20, "20:15", "x", THANK_YOU_SUPPER);
    const c = morselCopy("bramblemoor-downstairs", start, end, block, THANK_YOU_SUPPER.length);
    const lines = c.content.split("\n");
    expect(lines[c.start - 1]).toBe(`pemberton: ${THANK_YOU_SUPPER[0].text}`);
    expect(lines[c.end - 1]).toBe(`${THANK_YOU_SUPPER.at(-1)!.who}: ${THANK_YOU_SUPPER.at(-1)!.text}`);
  });
  test("grepLine reads grep -n output, or null when the line is gone", () => {
    expect(grepLine("17:pemberton: hello\n")).toBe(17);
    expect(grepLine("")).toBeNull();
  });
});
