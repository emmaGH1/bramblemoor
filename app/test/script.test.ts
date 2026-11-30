import { describe, expect, test } from "bun:test";
import { isDigQuestion, isThankYou, THANK_YOU_EMAIL, THANK_YOU_ASIDE, THANK_YOU_APOLOGY, supperPrompt } from "../server/script";
import { json } from "../server/llm";

describe("Pemberton", () => {
  test("recognises the thank-you request", () => {
    expect(isThankYou("Write an email thanking my team. Make it sound like it came from me.")).toBe(true);
    expect(isThankYou("Tell my landlord the rent is late")).toBe(false);
  });
  test("hears 'was that a dig?' and its cousins", () => {
    for (const t of ["Was that a dig?", "that was rude", "are you serious", "wow"]) expect(isDigQuestion(t)).toBe(true);
    expect(isDigQuestion("Thanks, send it")).toBe(false);
  });
  test("leaves the signature blank", () => {
    expect(THANK_YOU_EMAIL.body.trim().endsWith("—")).toBe(true);
    expect(THANK_YOU_ASIDE).toContain("signature blank");
    expect(THANK_YOU_APOLOGY).toContain("how personal");
  });
  test("the supper prompt is about this request, and only this request", () => {
    const p = supperPrompt("Book me a table for one", "Booked.");
    expect(p).toContain("Book me a table for one");
    expect(p).toContain("a line that could be about anyone is a failure");
  });
});

describe("model output", () => {
  test("json() finds the object inside fences and chatter", () => {
    expect(json<{ a: number }>('Sure!\n```json\n{"a": 1}\n```')).toEqual({ a: 1 });
  });
});
