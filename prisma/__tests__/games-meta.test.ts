import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { extractMetaFromVue } from "../games-meta";

const cases = [
  {
    slug: "memory",
    name: "Memory",
    description:
      "Play memory, the game that helps you with your Dutch vocabulary. Turn up your volume to hear the Dutch pronunciation",
  },
  {
    slug: "detective",
    name: "De Detective",
    description:
      "Be a detective! Discover who stole the Queen's crown. Be careful! Use the stressed form only when you are sure about the culprit. (5 acts, 6 questions)",
  },
  {
    slug: "deofhet",
    name: "De or (B)het",
    description:
      'Play "De or (b)het", guess if the word is a de or an het word, do your bet and don\'t lose your fake guilder!',
  },
  {
    slug: "passport",
    name: "Passport Control",
    description:
      "Play passport control, put the verbs in the right queue and keep the line as short as possible",
  },
  {
    slug: "bijvoemojilijk",
    name: "Bijvoemojilijk",
    description: "Play bijvoemojilijk, how many emojis you can guess?",
  },
  {
    slug: "fiets-of-sofa",
    name: "Fiets of Sofa",
    description:
      "Play Fiets of Sofa: help Daan decide whether the weather is good for cycling or better spent on the sofa.",
  },
] as const;

describe("extractMetaFromVue", () => {
  it.each(cases)(
    "$slug extracts the intro description without placeholders",
    ({ slug, name, description }) => {
      const content = fs.readFileSync(
        path.join(process.cwd(), "app/pages/games", `${slug}.vue`),
        "utf8",
      );
      const meta = extractMetaFromVue(content);
      expect(meta.name).toBe(name);
      expect(meta.description).toBe(description);
      expect(meta.description).not.toContain("{{");
    },
  );
});
