// Pure helpers for reading the supper minutes. No I/O, so they are easy to test.

export type Spoken = { n: number; who: string; text: string };
export type SeenLine = { n: number; who: string; length: number; text?: string };

/** Every spoken line in minutes.md, with its 1-based line number in the file. */
export function spokenLines(minutes: string): Spoken[] {
  return minutes
    .split("\n")
    .map((t, i) => ({ n: i + 1, t }))
    .filter((x) => /^[a-z]+: /.test(x.t))
    .map((x) => ({ n: x.n, who: x.t.split(":")[0], text: x.t.slice(x.t.indexOf(":") + 2) }));
}

/** What you can see through the keyhole: everything redacted except lines Morsel leaked. */
export function throughTheKeyhole(spoken: Spoken[], leaked: [number, number][], last = 10): SeenLine[] {
  return spoken.slice(-last).map((l) => {
    const isLeaked = leaked.some(([a, b]) => l.n >= a && l.n <= b);
    return { n: l.n, who: l.who, length: l.text.length, text: isLeaked ? l.text : undefined };
  });
}

/** The block appended to minutes.md for one supper, and where its spoken lines land. */
export function supperBlock(beforeLineCount: number, time: string, request: string, lines: { who: string; text: string }[]) {
  const block =
    `\n## ${time} · re: “${request.replace(/\n/g, " ").slice(0, 80)}”\n` + lines.map((l) => `${l.who}: ${l.text}`).join("\n") + "\n";
  const start = beforeLineCount + 3; // blank line, header, then the first spoken line
  return { block, start, end: start + lines.length - 1 };
}

/** Strip quotes and the trailing full stop so a line can be quoted back at Pemberton. */
export function cleanQuote(q: string): string {
  return q.replace(/^[\s"'“”]+|[\s"'“”.]+$/g, "");
}

/** Normalise model output into supper lines. */
export function tidyLines(raw: unknown[], max = 5): { who: string; text: string }[] {
  return (raw as any[])
    .filter((l) => l && l.who && l.text)
    .slice(0, max)
    .map((l) => ({ who: String(l.who).toLowerCase().replace(/[^a-z]/g, ""), text: String(l.text).trim().replace(/\s+/g, " ") }));
}

/** Morsel's copy: one header line, then the supper block exactly as it was written downstairs. */
export function morselCopy(source: string, start: number, end: number, block: string, n: number) {
  const content = `# copied from ${source}:supper/minutes.md lines ${start}-${end}\n${block}`;
  return { content, start: 4, end: 3 + n }; // header, blank, "## …" heading, then the spoken lines
}

/** Parse `grep -n` output into a line number, or null when the line is gone. */
export function grepLine(out: string): number | null {
  const m = out.trim().match(/^(\d+):/);
  return m ? Number(m[1]) : null;
}
