export type FietsOfSofaAnswer = "fiets" | "sofa";

export interface FietsOfSofaSentence {
  dutchSentence: string;
  translation: string;
  answer: FietsOfSofaAnswer;
  explanation: string;
}

export const fietsOfSofaSentences: FietsOfSofaSentence[] = [
  {
    dutchSentence: "Hoi Daan, prima fietsweer vandaag, hè?",
    translation: "Hi Daan, perfect cycling weather today, isn't it?",
    answer: "fiets",
    explanation:
      "Dry and calm with mild temperatures, ideal conditions for a bike ride.",
  },
  {
    dutchSentence: "Hoi Daan! Lekker weertje vandaag, hè?",
    translation: "Hi Daan! Nice weather today, isn't it?",
    answer: "fiets",
    explanation:
      "Mild, dry and pleasant, exactly the kind of day that invites a bike ride.",
  },
  {
    dutchSentence: "Kijk nou toch, Daan: het zonnetje schijnt weer.",
    translation: "Look at that, Daan: the sun is shining again.",
    answer: "fiets",
    explanation:
      "Sunshine keeps you visible and warm, with no rain to spoil the ride.",
  },
  {
    dutchSentence: "Droog en windstil vandaag, Daan. Perfect om even te fietsen.",
    translation: "Dry and calm today, Daan. Perfect for a quick ride.",
    answer: "fiets",
    explanation:
      "With no rain and no wind, it ticks the two boxes Dutch cyclists care about most.",
  },
  {
    dutchSentence: "Hoi Daan, het motregent een beetje, maar ja…",
    translation: "Hi Daan, it's drizzling a bit, but well…",
    answer: "fiets",
    explanation:
      "Light drizzle is easy to dress for, so it is still fine cycling weather.",
  },
  {
    dutchSentence: "Wacht nog even, Daan, er trekt zo'n buitje over.",
    translation: "Wait a moment, Daan, a shower is passing over.",
    answer: "fiets",
    explanation:
      "A passing shower clears quickly, so you can cycle once it has gone.",
  },
  {
    dutchSentence: "Hè Daan, wat een hondenweer vandaag.",
    translation: "Hey Daan, what miserable weather today.",
    answer: "sofa",
    explanation:
      "Heavy rain and wind make cycling unpleasant, so it is better to stay on the sofa.",
  },
  {
    dutchSentence: "Bah, Daan, baggerweer dit, hè?",
    translation: "Ugh, Daan, crap weather, isn't it?",
    answer: "sofa",
    explanation:
      "Persistent rain and gloom make for a wet, miserable ride.",
  },
  {
    dutchSentence: "Hoor je het, Daan? Het plenst weer.",
    translation: "Hear that, Daan? It's pouring again.",
    answer: "sofa",
    explanation:
      "Pouring rain means soaked clothes and poor visibility on the bike.",
  },
  {
    dutchSentence: "Daan, het regent pijpenstelen! Neem de paraplu mee.",
    translation: "Daan, it's raining cats and dogs! Take the umbrella with you.",
    answer: "sofa",
    explanation:
      "Heavy rain is no weather for two wheels, so take the umbrella instead.",
  },
  {
    dutchSentence: "Brr, guur windje, hè Daan? Trek je jas maar goed dicht.",
    translation: "Brr, chilly wind, eh Daan? Bundle up well.",
    answer: "sofa",
    explanation:
      "Cold, biting wind makes cycling uncomfortable and tiring.",
  },
  {
    dutchSentence: "Pas op, hè Daan: ijzel op de weg daar.",
    translation: "Careful now, Daan. Black ice on the road over there.",
    answer: "sofa",
    explanation:
      "Ice makes the cycle paths dangerously slippery, so leave the bike at home.",
  },
  {
    dutchSentence:
      "Hoi Daan, het is frisjes, maar met dit zonnetje fiets je zo warm.",
    translation:
      "Hi Daan, it's a bit chilly, but with this sunshine you warm up quickly on the bike.",
    answer: "fiets",
    explanation:
      "Cold air is fine when it is dry and sunny, and you warm up as soon as you start pedalling.",
  },
  {
    dutchSentence:
      "Daan, de wind zit in de rug vandaag, dus je bent zo in het centrum.",
    translation:
      "Daan, the wind is at your back today, so you'll be in the centre in no time.",
    answer: "fiets",
    explanation:
      "A tailwind makes cycling easy and fast, so this is a great day to ride.",
  },
  {
    dutchSentence:
      "Hoi Daan, het is droog gebleven vannacht, dus de fietspaden liggen er goed bij.",
    translation:
      "Hi Daan, it stayed dry overnight, so the cycle paths are in good shape.",
    answer: "fiets",
    explanation:
      "Dry overnight means no puddles or slippery patches on the cycle paths.",
  },
  {
    dutchSentence:
      "Lekker hoor, Daan: een graadje of vijftien en bijna geen wind.",
    translation: "Lovely, Daan: around fifteen degrees and barely any wind.",
    answer: "fiets",
    explanation:
      "Mild temperatures and calm air are the ideal combination for a comfortable ride.",
  },
  {
    dutchSentence:
      "Daan, het waait hard genoeg om je van de dijk te blazen.",
    translation: "Daan, it's windy enough to blow you off the dyke.",
    answer: "sofa",
    explanation:
      "Gale-force gusts are dangerous on a bike, especially on open roads.",
  },
  {
    dutchSentence:
      "Hoi Daan, het vriest dat het kraakt en de fietspaden zijn spekglad.",
    translation:
      "Hi Daan, it's freezing hard and the cycle paths are icy and slippery.",
    answer: "sofa",
    explanation:
      "Freezing temperatures and icy cycle paths make cycling unsafe.",
  },
  {
    dutchSentence: "Daan, het onweert zo meteen. Blijf maar lekker binnen.",
    translation: "Daan, there's thunder coming. Stay cosy indoors.",
    answer: "sofa",
    explanation:
      "Thunderstorms bring lightning and heavy downpours, so it is safer to stay inside.",
  },
  {
    dutchSentence:
      "Hoi Daan, natte sneeuw en een gevoelstemperatuur van min vijf, bah.",
    translation:
      "Hi Daan, wet snow and a wind chill of minus five. Ugh.",
    answer: "sofa",
    explanation:
      "Wet snow and freezing wind make the bike ride cold, wet and slippery.",
  },
];
