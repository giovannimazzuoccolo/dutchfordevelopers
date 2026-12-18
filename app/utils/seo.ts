export const fallbackDescription =
  "Learn Dutch like a programming language: grammar explained for developers, games to practise de/het, verbs and pronouns, and real Dutch news to read.";

export const fallbackOgImage =
  "https://www.dutchfordevelopers.com/og-cover.jpg";

export const seoDescriptions: Record<string, string> = {
  nouns:
    "Dutch nouns explained for developers: de/het articles, plurals, exceptions and diminutives, with tables, examples and games to practise.",
  pronouns:
    "Learn Dutch pronouns (voornaamwoorden): personal, stressed vs unstressed and possessive forms, with tables, examples and the Detective game.",
  verbs:
    "Dutch verbs explained simply: present, past and future tenses, regular conjugation tables and examples — the functions of your Dutch sentences.",
  adverbs:
    "Dutch adverbs explained with examples: adverbs of time, place, manner and degree, where they sit in a sentence, and common word lists.",
  prepositions:
    "Dutch prepositions as links between words: op, aan and more, explained with everyday examples from supermarkets, signs and daily life in NL.",
  adjectives:
    "Dutch adjectives explained: position before the noun, attributive vs predicative forms, and -e endings by gender and number, with examples.",
  conjunctions:
    "Dutch conjunctions explained: coordinating vs subordinating conjunctions, joining words and clauses, word order and sentence examples.",
  numbers:
    "Dutch numbers explained: counting from 0 to 100 and beyond, with pronunciation tips and everyday examples for shopping and daily life.",
  er: "The Dutch word 'er' explained: location uses like 'er is een probleem', combinations like 'erheen', and the patterns English speakers miss.",
  memory:
    "Play Memory in Dutch: match pictures and words to grow your vocabulary, with Dutch pronunciation spoken aloud. Free, no sign-up needed.",
  detective:
    "Play De Detective: choose the correct stressed or unstressed Dutch pronouns to unmask the culprit in this grammar game for learners.",
  deofhet:
    "Play De or (B)het: guess whether each Dutch noun takes de or het, bet your fake guilders, and master Dutch articles the fun way.",
  passport:
    "Play Passport Control: put Dutch verbs in the right queue by tense, person and regularity in this conjugation game for learners.",
  bijvoemojilijk:
    "Play Bijvoemojilijk: guess which emoji matches the Dutch adjective and build vocabulary — a playful adjective game for Dutch learners.",
  "fiets-of-sofa":
    "Play Fiets of Sofa: read Daan's Dutch weather small talk and decide whether it's cycling weather or sofa weather — a free game for Dutch learners.",
};

export function seoFor(key: string, title: string, ogType = "website") {
  const description = seoDescriptions[key] ?? fallbackDescription;
  const fullTitle = `${title} · Dutch for Developers`;
  return {
    title: fullTitle,
    description,
    ogTitle: fullTitle,
    ogDescription: description,
    ogImage: fallbackOgImage,
    ogType,
  };
}
