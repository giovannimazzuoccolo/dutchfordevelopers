import { describe, expect, it } from "vitest";
import { detectiveActs, route1 } from "../detective";

describe("De Detective data", () => {
  it("has five acts covering six questions", () => {
    expect(detectiveActs.map((act) => act.number)).toEqual([1, 2, 3, 4, 5]);
    expect(route1.map((phrase) => phrase.act)).toEqual([1, 2, 3, 3, 4, 5]);
  });

  it("every question has two options, a matching solution, and an explanation", () => {
    for (const phrase of route1) {
      expect(phrase.questions).toHaveLength(2);
      expect(phrase.questions.map((q) => q.nl)).toContain(phrase.solution);
      expect(phrase.explanation.nl.length).toBeGreaterThan(0);
      expect(phrase.explanation.en.length).toBeGreaterThan(0);
    }
  });

  it("English translations carry no emoji prefix", () => {
    const prefixes = ["🕵️", "👸", "👧", "🤵"];
    const english = route1.flatMap((phrase) => [
      phrase.intro.en,
      ...phrase.questions.map((q) => q.en),
      phrase.answer.en,
      phrase.explanation.en,
      ...detectiveActs.map((act) => act.titleEn),
    ]);
    for (const text of english) {
      expect(prefixes.some((prefix) => text.startsWith(prefix))).toBe(false);
    }
  });

  it("Q2 justifies informal address to the princess", () => {
    expect(route1[1].intro.nl).toContain("Je kent haar goed");
    expect(route1[1].solution).toContain("Jij hebt");
  });

  it("Act 3 asks the gardener with unstressed informal je", () => {
    expect(route1[2].solution).toContain("Waar was je");
    expect(route1[2].explanation.nl).toContain("onbenadrukte");
    expect(route1[2].explanation.en).toContain("unstressed");
  });

  it("Act 4 reports formally to the Queen and Act 5 calls out the butler informally", () => {
    expect(route1[4].solution).toContain("Uw kok");
    expect(route1[5].solution).toContain("Jij hebt het eten vergeten");
    expect(route1[5].answer.nl).toContain("frikandellen met stroopwafel");
  });

  it("Act 3 report reply is spoken by the Queen", () => {
    expect(route1[3].answer.nl.startsWith("👸")).toBe(true);
    expect(route1[3].solution).toContain("Uw tuinman");
  });
});
