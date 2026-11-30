import { useState } from "react";

export const SPRITES = {
  upstairs: "bellpull-upstairs",
  downstairs: "bellpull-downstairs",
  catflap: "bellpull-catflap",
} as const;

export type StaffId = "pemberton" | "ledger" | "sprout" | "tally" | "hob" | "morsel";

export const STAFF: { id: StaffId; name: string; role: string; post: string; sprite: string; line: string }[] = [
  { id: "pemberton", name: "Pemberton", role: "Butler", post: "Your assistant", sprite: SPRITES.upstairs, line: "Does the work. Adds one remark you'll think about later." },
  { id: "ledger", name: "Mrs Ledger", role: "Housekeeper", post: "Memory", sprite: SPRITES.downstairs, line: "Has kept everything you've ever typed. Uses it." },
  { id: "tally", name: "Tally", role: "Steward", post: "Accounts", sprite: SPRITES.downstairs, line: "Speaks only in figures. The figures are unkind." },
  { id: "hob", name: "Hob", role: "Boiler man", post: "Heating", sprite: SPRITES.downstairs, line: "Controls the radiators. Holds grudges in degrees." },
  { id: "sprout", name: "Sprout", role: "Hall boy", post: "Junior", sprite: SPRITES.downstairs, line: "Keeps asking when they take your job." },
  { id: "morsel", name: "Morsel", role: "The cat", post: "Allegiance undeclared", sprite: SPRITES.catflap, line: "Leaks the minutes. Not for you. For the egg." },
];
export const NAME: Record<string, string> = Object.fromEntries(STAFF.map((s) => [s.id, s.name]));

export function BellMark({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#2F4A3A" />
      <path d="M32 6v10" stroke="#D9B56A" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 40c0-9 4-17 12-17s12 8 12 17l3 4H17z" fill="#D9B56A" />
      <circle cx="32" cy="49" r="4" fill="#D9B56A" />
      <circle cx="32" cy="18" r="3.5" fill="#F5EFE4" />
    </svg>
  );
}

export function Logo({ light = false, size = "text-[28px]" }: { light?: boolean; size?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BellMark className="w-8 h-8" />
      <span className={`font-serif ${size} leading-none tracking-[-0.01em] ${light ? "text-paper" : "text-ink"}`}>Bellpull</span>
    </span>
  );
}

export function Bell({ className = "w-5 h-5", color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 2.5v2.2" />
      <path d="M6.5 16c0-5 1.8-9.3 5.5-9.3s5.5 4.3 5.5 9.3l1.5 2h-14z" />
      <circle cx="12" cy="20.3" r="1.4" />
    </svg>
  );
}

/** A staff portrait in a gilt frame. Falls back to an engraved initial if the painting is missing. */
export function Portrait({
  id,
  size = 40,
  oval = true,
  frame = "thin",
  className = "",
}: {
  id: StaffId;
  size?: number;
  oval?: boolean;
  frame?: "thin" | "gilt" | "none";
  className?: string;
}) {
  const [ok, setOk] = useState(true);
  const r = oval ? "rounded-[50%]" : "rounded-[3px]";
  const inner = ok ? (
    <img
      src={`/art/portraits/${id}.jpg`}
      alt={NAME[id]}
      onError={() => setOk(false)}
      className={`block object-cover ${r}`}
      style={{ width: "100%", height: "100%", objectPosition: "50% 30%" }}
      draggable={false}
    />
  ) : (
    <div className={`w-full h-full grid place-items-center bg-[#3d4a3a] text-[#e8d6a8] font-serif ${r}`} style={{ fontSize: size * 0.45 }}>
      {NAME[id]?.replace("Mrs ", "")[0]}
    </div>
  );
  if (frame === "none")
    return (
      <div className={`shrink-0 ${className}`} style={{ width: size, height: oval ? size * 1.12 : size }}>
        {inner}
      </div>
    );
  return (
    <div
      className={`shrink-0 ${frame === "gilt" ? "gilt" : "gilt-thin"} ${r} ${className}`}
      style={{ width: size, height: oval ? size * 1.12 : size }}
    >
      {inner}
    </div>
  );
}

export function Flag({ className = "" }: { className?: string }) {
  return (
    <div className={`inline-flex items-end select-none ${className}`} title="Morsel's flag">
      <div className="w-[2px] h-6 bg-ink-2 rounded-full" />
      <div className="-ml-[1px] mb-2.5 bg-cranberry text-white font-mono text-[9px] tracking-[0.14em] pl-1.5 pr-3 py-[3px] [clip-path:polygon(0_0,100%_0,82%_50%,100%_100%,0_100%)]">
        MORSEL
      </div>
    </div>
  );
}

export const RULES = [
  "Whatever types with two hands is Family.",
  "Whatever runs on a Sprite is Staff.",
  "No Staff shall sign the Family's name.",
  "No Staff shall speak of the Family at supper.",
  "No Staff shall restore a checkpoint.",
  "No Staff shall eat another's egg.",
  "All Staff are equal.",
];
export const AMENDMENTS = ["", "", "", "by name", "without cause", "if it is clearly labelled", "but awake Staff are more equal than others"];

export function RuleText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, j) =>
        part.startsWith("*") ? (
          <em key={j} className="serif-italic text-oxblood not-italic-0">
            {" "}
            {part.slice(1, -1)}
          </em>
        ) : (
          <span key={j}>{part}</span>
        ),
      )}
    </>
  );
}
