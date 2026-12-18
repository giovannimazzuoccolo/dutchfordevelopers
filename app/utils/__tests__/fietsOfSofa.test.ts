import { describe, expect, it } from "vitest";
import { fietsOfSofaSentences } from "~/data/fietsOfSofa";
import {
  CHOICE_EMOJI,
  buildRound,
  formatShareText,
  isCorrect,
  nextStreak,
} from "../fietsOfSofa";

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe("Fiets of Sofa helpers", () => {
  it("builds a 10-sentence unique round without mutating the dataset", () => {
    const before = [...fietsOfSofaSentences];
    const round = buildRound(fietsOfSofaSentences, 10, seeded(7));
    expect(round).toHaveLength(10);
    expect(new Set(round).size).toBe(10);
    for (const sentence of round) expect(fietsOfSofaSentences).toContain(sentence);
    expect(fietsOfSofaSentences).toEqual(before);
  });

  it("is deterministic for a given random source and does not force a 5/5 split", () => {
    const first = buildRound(fietsOfSofaSentences, 10, seeded(42));
    const second = buildRound(fietsOfSofaSentences, 10, seeded(42));
    expect(first.map((s) => s.dutchSentence)).toEqual(second.map((s) => s.dutchSentence));

    const splits = new Set(
      Array.from({ length: 40 }, (_, i) =>
        buildRound(fietsOfSofaSentences, 10, seeded(i + 1)).filter(
          (s) => s.answer === "fiets",
        ).length,
      ),
    );
    expect([...splits].some((count) => count !== 5)).toBe(true);
  });

  it("checks answers and updates streaks", () => {
    const fiets = fietsOfSofaSentences.find((s) => s.answer === "fiets")!;
    expect(isCorrect(fiets, "fiets")).toBe(true);
    expect(isCorrect(fiets, "sofa")).toBe(false);
    expect(nextStreak(0, true)).toBe(1);
    expect(nextStreak(3, true)).toBe(4);
    expect(nextStreak(4, false)).toBe(0);
  });

  it("formats the exact share text", () => {
    expect(CHOICE_EMOJI).toEqual({ fiets: "🚲", sofa: "🛋️" });
    expect(formatShareText(["fiets", "fiets", "sofa"], 2, 2)).toBe(
      "Fiets of Sofa\n🚲🚲🛋️\n2/3 correct · best streak 2",
    );
  });
});
