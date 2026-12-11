/// <reference types="node" />
import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

// static list of course topics was originally defined in the frontend
// content file.  We inline it here so that the seed script doesn’t have to
// resolve application modules at runtime.
const courseTopic = [
  {
    title: "Nouns",
    slug: "nouns",
    description:
      "Learn about nouns, articles and play the memory game to increase your vocabulary ",
  },
  {
    title: "Pronouns",
    slug: "pronouns",
    description:
      "Learn about Pronouns, to replace effectively nouns in sentences. Play the detective game to improve your dutch pronouns knowledge!",
  },
  {
    title: "Verbs",
    slug: "verbs",
    description:
      'The "function" of your sentences. Read this chapter to learn everything about it!',
  },
  {
    title: "Adverbs",
    slug: "adverbs",
    description:
      "Add important pieces of information about your sentences with adverbs!",
  },
  {
    title: "Prepositions",
    slug: "preposition",
    description:
      "Prepositions are necessary for your sentences, discover how to use them!",
  },
  {
    title: "Adjectives",
    slug: "adjectives",
    description:
      '"A picture is worth a thousand words", but you can learn them here.',
  },
  {
    title: "Conjunctions",
    slug: "conjunctions",
    description:
      "Learn how to structure complex sentences with the use of conjunctions.",
  },
  {
    title: "Numbers",
    slug: "numbers",
    description:
      "As a developer, numbers are things that we are using every day. But in Dutch.",
  },
  {
    title: "Er",
    slug: "er",
    description:
      "Er is probably the hardest Dutch word: learn its many uses, from 'there is' to 'erheen'.",
  },
];

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set to run the seed script");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  for (const t of courseTopic) {
    const route = `/learn/${t.slug}`;
    const data = {
      title: t.title,
      description: t.description,
      route,
      image: "",
    };

    // Match by canonical route or by title, so a legacy row with a
    // non-canonical route (e.g. /learn/prepositions) is repaired in place
    // instead of leaving a duplicate broken course behind.
    const existing = await prisma.course.findFirst({
      where: { OR: [{ route }, { title: t.title }] },
    });
    if (existing) {
      await prisma.course.update({ where: { id: existing.id }, data });
      console.log("updated course", route);
    } else {
      await prisma.course.create({ data });
      console.log("created course", route);
    }
  }

  // confirm
  const saved = await prisma.course.findMany({
    where: {
      route: { in: courseTopic.map((t) => `/learn/${t.slug}`) },
    },
  });
  console.log("seeded courses count", saved.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
