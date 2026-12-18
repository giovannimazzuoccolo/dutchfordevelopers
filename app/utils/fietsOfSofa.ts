import type { FietsOfSofaAnswer, FietsOfSofaSentence } from "~/data/fietsOfSofa";

export const ROUND_SIZE = 10;
export const INPUT_LOCK_MS = 300;

export const CHOICE_EMOJI: Record<FietsOfSofaAnswer, string> = {
  fiets: "🚲",
  sofa: "🛋️",
};

export const CHOICE_LABEL: Record<FietsOfSofaAnswer, string> = {
  fiets: "Fiets",
  sofa: "Sofa",
};

export type BestLookupStatus = "not-needed" | "loading" | "ready" | "error";

export function buildRound(
  sentences: FietsOfSofaSentence[],
  size: number = ROUND_SIZE,
  random: () => number = Math.random,
): FietsOfSofaSentence[] {
  const shuffled = [...sentences];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, size);
}

export function isCorrect(
  sentence: FietsOfSofaSentence,
  guess: FietsOfSofaAnswer,
): boolean {
  return sentence.answer === guess;
}

export function nextStreak(streak: number, correct: boolean): number {
  return correct ? streak + 1 : 0;
}

export function formatShareText(
  guesses: FietsOfSofaAnswer[],
  score: number,
  bestStreak: number,
): string {
  const trail = guesses.map((guess) => CHOICE_EMOJI[guess]).join("");
  return `Fiets of Sofa\n${trail}\n${score}/${guesses.length} correct · best streak ${bestStreak}`;
}
