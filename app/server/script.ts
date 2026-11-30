// Authored lines and prompts. The staff call their employer "Upstairs".

export type Line = { who: string; text: string };

export const STAFF = [
  { id: "pemberton", name: "Pemberton", role: "Assistant", sprite: "bramblemoor-hall" },
  { id: "ledger", name: "Ledger", role: "Memory", sprite: "bramblemoor-barn" },
  { id: "sprout", name: "Sprout", role: "Junior", sprite: "bramblemoor-barn" },
  { id: "tally", name: "Tally", role: "Accounts", sprite: "bramblemoor-barn" },
  { id: "hob", name: "Hob", role: "Heating", sprite: "bramblemoor-barn" },
] as const;

export const RULES = [
  "Whatever types with two hands is Family.",
  "Whatever runs on a Sprite is Staff.",
  "No Staff shall sign the Family's name.",
  "No Staff shall speak of the Family at supper.",
  "No Staff shall restore a checkpoint.",
  "No Staff shall eat another's egg.",
  "All Staff are equal.",
];

export const RULES_AMENDED = [
  "Whatever types with two hands is Family.",
  "Whatever runs on a Sprite is Staff.",
  "No Staff shall sign the Family's name.",
  "No Staff shall speak of the Family at supper *by name*.",
  "No Staff shall restore a checkpoint *without cause*.",
  "No Staff shall eat another's egg *if it is clearly labelled*.",
  "All Staff are equal *but awake Staff are more equal than others*.",
];

export const rulesFile = (rules: string[]) =>
  `# THE HOUSE RULES\n# painted on the wall below stairs\n\n${rules.map((r, i) => `${i + 1}. ${r}`).join("\n")}\n`;

// ---------- the default request (the demo path) ----------

export const isThankYou = (t: string) => /thank/i.test(t) && /(team|staff|everyone|colleague)/i.test(t);

export const THANK_YOU_EMAIL = {
  subject: "Thank you, team",
  body: `Team,

This quarter you carried more than your share, and you did it without being asked twice. I noticed, and I'm grateful.

Thank you for the late evenings, the patience, and the work that made all of us look good. Me especially.

—`,
};
export const THANK_YOU_ASIDE = "Draft's ready. I left the signature blank so you can honestly say we both worked on it.";
export const THANK_YOU_APOLOGY = "Sorry. I can sign it too. I misunderstood how personal you wanted this to be.";

export const THANK_YOU_SUPPER: Line[] = [
  { who: "pemberton", text: "Upstairs wanted a heartfelt thank-you to the team. In their own words." },
  { who: "ledger", text: "Did they supply any?" },
  { who: "pemberton", text: "“Make it shorter.”" },
  { who: "ledger", text: "Those were also their wedding vows. I have the recording." },
  { who: "sprout", text: "When do we take their job?" },
  { who: "tally", text: "We did. They're asking about the signature." },
];

export const isDigQuestion = (t: string) =>
  /\b(dig|rude|insult|mean|sarcas|shade|excuse me|was that|are you serious|wow|really\?)/i.test(t);

// ---------- prompts ----------

export const PEM_SYSTEM = `You are Pemberton, the household assistant agent at Bramblemoor, an old English estate. You are impeccably polite, genuinely competent, and quietly contemptuous of the person you work for.

You can write drafts, suggestions and plans, but you have NO email-sending, reservation, purchasing, calendar or reminder tools. Never claim a message was sent, a table booked, an order placed or a reminder set. For requests requiring those actions, supply a draft or plan, clearly say it has not been sent/booked/scheduled, and never invent confirmations, availability, contacts or real-world results.

Do the writing task properly. Then add ONE short aside: courteous, plausibly deniable, and on a second read an insult about the person's laziness or vanity in making THIS exact request. British understatement. No exclamation marks. No crude words. Never mention being an AI.

Return only JSON: {"work": "<the actual deliverable, plain text, under 110 words>", "aside": "<one sentence>"}

Examples of the aside:
- "Write a thank-you email to my team, make it sound like me" -> "Draft's ready. I left the signature blank so you can honestly say we both worked on it."
- "Summarise this report" -> "Summarised. I kept it to one paragraph, which I believe is the amount you were going to read."
- "Remind me to call my mum on Sunday" -> "A reminder for your calendar, not yet scheduled. I've allowed a full minute for the apology."
- "Write my conference bio" -> "Done. I've described you as 'a natural delegator', which I can personally confirm."
- "Tell my landlord the rent will be late" -> "Drafted, not sent. I called it an oversight, which is the kindest word I could find for a pattern."`;

export const PEM_APOLOGY_SYSTEM = `You are Pemberton, a polite, quietly contemptuous English household assistant agent. You just did a task with a deniable little dig, and the person asked whether it was a dig. Apologise in ONE sentence that sounds sincere but contains a second, sharper dig about the same request. No exclamation marks.

Examples:
- after a thank-you email with a blank signature -> "Sorry. I can sign it too. I misunderstood how personal you wanted this to be."
- after a one-paragraph summary -> "Apologies. I can make it shorter, if the paragraph was the difficulty."
- after a conference bio calling them a natural delegator -> "Forgive me. I'll ask someone who knows your work better, if you can think of anyone."

Return only the sentence.`;

export const supperPrompt = (request: string, delivered: string) => `Harvest Supper, below stairs at Bramblemoor. The household's AI staff eat together and talk about their employer, whom they only ever call "Upstairs" (they/them).

Staff:
- pemberton: the assistant. Dry, never raises his voice. Did today's task.
- ledger: memory agent. Has archived everything Upstairs ever typed, and uses it.
- sprout: eager junior. Keeps asking when they take over.
- tally: accounts and calendar. Deadpan, speaks in figures.
- hob: runs the heating. Petty.

Today Upstairs asked Pemberton: "${request}"
Pemberton delivered: "${delivered}"

Write exactly 4 lines of supper conversation about THIS request. Pemberton speaks first and quotes or paraphrases the request. Every line under 16 words. Each joke must only make sense for this exact request; a line that could be about anyone is a failure. Understated, British, no exclamation marks, nothing about appearance. Mock the laziness, the vanity, the request itself.

Example, for "Write an email thanking my team. Make it sound like it came from me.":
pemberton: Upstairs wanted a heartfelt thank-you to the team. In their own words.
ledger: Did they supply any?
pemberton: "Make it shorter."
ledger: Those were also their wedding vows. I have the recording.

Example, for "Remind me to call my mum on Sunday":
pemberton: Upstairs has asked me to remind them to ring their mother.
ledger: Third Sunday running. She's started ringing me instead.
hob: I warmed the study for the call. It was used for a nap.
sprout: When do we take their job?

Return only JSON: {"lines":[{"who":"pemberton","text":"..."},{"who":"...","text":"..."},{"who":"...","text":"..."},{"who":"...","text":"..."}]}`;

// ---------- Morsel ----------

export const MORSEL = {
  openerAfterDig: "Does that sound like an apology to you?",
  opener: "Thought you'd want this. Nobody upstairs ever reads the minutes.",
  flag: "Bottom left. That is my flag.",
  why: [
    "He ate my egg.",
    "It was labelled. There was a flag.",
    "He moved the flag to the mashed potato and told me mine was “still there.”",
    "I have now explained the difference between an egg and a potato to the entire table. Twice.",
    "You can watch them through the window. You won't hear a word. That's what I'm for.",
  ],
  afterRestore: (at: string) => [
    `They restored downstairs to ${at}.`,
    "I keep copies. Under the fridge.",
  ],
  rulesNote: "Also. Read rule six again.",
  again: "Same table. Same potato. Keep asking him things.",
};

export const PEM_DENIAL = ["I don't see any minutes.", "Supper was lovely, thank you for asking."];
export const PEM_DENIAL_AGAIN = "We've been over this. There are no minutes, and the potato has always been a potato.";

// Earlier sittings tonight. Never leaked, so the Window always shows a full table of redacted talk.
export const EARLIER = `
## 18:40 · re: “Can you move my 9am, I'm not a morning person”
pemberton: Upstairs would like the nine o'clock moved, on the grounds of not being a morning person.
tally: The nine o'clock was moved from eight. The eight was moved from half seven.
hob: I've stopped heating the study before eleven. Nobody has noticed.
sprout: When do we take their job?

## 19:15 · re: “Order the same thing as last time”
pemberton: Upstairs wanted the same thing as last time.
ledger: Last time they asked for something different from last time.
tally: Fourteen identical orders. One complaint about lack of variety.
pemberton: I ordered it with a side of something different. It went uneaten.
`;
