export type ReadingLevel = "A2" | "B1" | "B2";

/**
 * Rough CEFR estimate for a Dutch news snippet, from two cheap signals:
 * average sentence length and the share of long words (>= 8 letters,
 * common in Dutch compounds). Score = avgSentenceLength + 40 * longRatio.
 * Bands: < 20 -> A2, 20-24 -> B1, >= 24 -> B2. Empty text falls back to B1.
 * This is an estimate for labelling, not a certified CEFR classification.
 */
export function estimateReadingLevel(text: string): ReadingLevel {
  const words = text.toLowerCase().match(/[a-zà-ÿ']+/g) ?? [];
  if (words.length === 0) return "B1";

  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const avgSentenceLength = words.length / Math.max(sentences.length, 1);
  const longWordRatio =
    words.filter((w) => w.length >= 8).length / words.length;
  const score = avgSentenceLength + longWordRatio * 40;

  if (score < 20) return "A2";
  if (score < 24) return "B1";
  return "B2";
}
