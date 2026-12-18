import { describe, expect, it } from "vitest";
import { fietsOfSofaSentences } from "../fietsOfSofa";

describe("Fiets of Sofa dataset", () => {
  it("has 20 balanced sentences addressed to Daan", () => {
    expect(fietsOfSofaSentences).toHaveLength(20);
    expect(fietsOfSofaSentences.filter((s) => s.answer === "fiets")).toHaveLength(10);
    expect(fietsOfSofaSentences.filter((s) => s.answer === "sofa")).toHaveLength(10);
    for (const sentence of fietsOfSofaSentences) {
      expect(sentence.dutchSentence).toContain("Daan");
      expect(sentence.dutchSentence).not.toContain("Tom");
      expect(sentence.answer === "fiets" || sentence.answer === "sofa").toBe(true);
      expect(sentence.translation.trim().length).toBeGreaterThan(0);
      expect(sentence.explanation.trim().length).toBeGreaterThan(0);
      for (const text of [
        sentence.dutchSentence,
        sentence.translation,
        sentence.explanation,
      ]) {
        expect(text).not.toMatch(/[—–]/);
      }
    }
  });

  it("keeps Dutch sentences, translations and explanations unique", () => {
    expect(new Set(fietsOfSofaSentences.map((s) => s.dutchSentence)).size).toBe(20);
    expect(new Set(fietsOfSofaSentences.map((s) => s.translation)).size).toBe(20);
    expect(new Set(fietsOfSofaSentences.map((s) => s.explanation)).size).toBe(20);
  });
});
