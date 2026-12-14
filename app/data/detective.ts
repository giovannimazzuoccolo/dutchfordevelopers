type Phrase = {
    act: number;
    intro: {
        nl: string
        en: string
    }
    questions: {
        nl: string
        en: string
    }[]
    solution: string
    explanation: {
        nl: string
        en: string
    }
    answer: {
        nl: string
        en: string
    }
}

export type Phrases = Phrase[]

export interface DetectiveAct {
    number: number
    title: string
    objective: {
        nl: string
        en: string
    }
}

export const detectiveActs: DetectiveAct[] = [
    {
        number: 1,
        title: "At Court",
        objective: {
            nl: "Wees beleefd tegen de koningin: gebruik U.",
            en: "Be formal with the Queen: use U.",
        },
    },
    {
        number: 2,
        title: "At the Library",
        objective: {
            nl: "Gebruik benadrukt jij als je iemand beschuldigt.",
            en: "Use stressed jij when you accuse someone.",
        },
    },
    {
        number: 3,
        title: "Back at Court",
        objective: {
            nl: "Wissel van register: U tegen de koningin, je tegen de tuinman.",
            en: "Switch register: U to the Queen, je to the gardener.",
        },
    },
    {
        number: 4,
        title: "The Dinner Is Late",
        objective: {
            nl: "Rapporteer beleefd aan de koningin over de kok.",
            en: "Report back formally to the Queen about the cook.",
        },
    },
    {
        number: 5,
        title: "The Butler Forgot",
        objective: {
            nl: "Spreek de butler informeel aan: hij is een collega.",
            en: "Address the butler informally: he is a colleague.",
        },
    },
]

export const route1: Phrases = [
    {
        act: 1,
        intro: {
            nl: '🕵️ Je vraagt de koningin of ze iets gezien heeft',
            en: 'You are asking the queen if she saw something',
        },
        questions: [
            {
                nl: '🕵️ Heb je iets gezien?',
                en: 'Have you seen something?',
            },
            {nl: '🕵️ Heb U iets gezien?', en: 'Have you seen something?'},
        ],
        solution: '🕵️ Heb U iets gezien?',
        explanation: {
            nl: 'U is de beleefde vorm tegen de koningin. Je zou hier te informeel zijn.',
            en: 'U is the formal form when addressing the queen. Je would be too informal here.',
        },
        answer: {
            nl: '👸 Ik zag iemand naar de bibliotheek rennen.',
            en: 'I saw someone running to the library',
        },
    },
    {
        act: 2,
        intro: {
            nl: '🕵️ Je gaat naar de bibliotheek en je vindt een oorbel die lijkt op die van de prinses. Je kent haar goed en je praat met haar',
            en: "You go to the library and find an earring that looks like the princess's. You know her well and you talk to her",
        },
        questions: [
            {
                nl: '🕵️ Je hebt de kroon gestolen!',
                en: 'You stole the crown!',
            },
            {nl: '🕵️ Jij hebt de kroon gestolen!', en: 'You stole the crown!'},
        ],
        solution: '🕵️ Jij hebt de kroon gestolen!',
        explanation: {
            nl: 'Jij is benadrukt: je legt de nadruk op háár in je beschuldiging. Je kent de prinses goed, dus je is prima; stress gaat over nadruk, niet over beleefdheid.',
            en: "Jij is stressed: it singles her out in your accusation. You know the princess well, so je is fine; stress is about emphasis, not politeness.",
        },
        answer: {
            nl: '👧 Het spijt me, het is zo glanzend!',
            en: 'I am sorry, it is so shiny!',
        },
    },
    {
        act: 3,
        intro: {
            nl: '🕵️ Terug bij de koningin vraag je haar opnieuw of ze iets gezien heeft',
            en: 'Back with the queen, you ask her again if she saw something',
        },
        questions: [
            {
                nl: '🕵️ Heb je iets gezien?',
                en: 'Have you seen something?',
            },
            {nl: '🕵️ Heb U iets gezien?', en: 'Have you seen something?'},
        ],
        solution: '🕵️ Heb U iets gezien?',
        explanation: {
            nl: 'Weer U tegen de koningin: dezelfde beleefde vorm als in act 1, nu met nieuwe informatie.',
            en: 'U again to the queen: the same formal form as in Act 1, now with new information.',
        },
        answer: {
            nl: '👸 Ik zie iemand uit het raam springen.',
            en: 'I see someone jumping out from the window',
        },
    },
    {
        act: 3,
        intro: {
            nl: '🕵️ Je gaat het raam inspecteren, en je ziet een grote voetstap met wat vuil eraan. In de tuin zie je de tuinman. Je kent hem goed en je praat met hem',
            en: 'You go to inspect the window, and you see a big footstep with some dirt attached to it. In the garden you see the gardener. You know him well and you talk to him',
        },
        questions: [
            {
                nl: '🕵️ Waar was je vanmorgen?',
                en: 'Where were you this morning?',
            },
            {nl: '🕵️ Waar was jij vanmorgen?', en: 'Where were you this morning?'},
        ],
        solution: '🕵️ Waar was je vanmorgen?',
        explanation: {
            nl: 'Je is de onbenadrukte informele vorm: een gewone, neutrale vraag aan de tuinman, die je kent. Jij is benadrukt en klinkt als een beschuldiging.',
            en: "Je is the unstressed informal form: a normal, neutral question to the gardener you know. Jij is stressed and sounds like an accusation.",
        },
        answer: {
            nl: '🧑‍🌾 Ik was in de tuin, bij de rozen.',
            en: 'I was in the garden, by the roses.',
        },
    },
    {
        act: 3,
        intro: {
            nl: '🕵️ Je gaat terug naar de koningin met wat je hebt gevonden',
            en: 'You go back to the queen with what you have found',
        },
        questions: [
            {
                nl: '🕵️ Uw tuinman is de dief!',
                en: 'Your gardener is the thief!',
            },
            {nl: '🕵️ Jouw tuinman is de dief!', en: 'Your gardener is the thief!'},
        ],
        solution: '🕵️ Uw tuinman is de dief!',
        explanation: {
            nl: 'Uw is de beleefde bezittelijke vorm tegen de koningin. Jouw is informeel.',
            en: 'Uw is the formal possessive when speaking to the queen. Jouw is informal.',
        },
        answer: {
            nl: '👸 Het lijkt erop dat ik een nieuwe tuinman nodig heb...',
            en: 'It seems that I need a new gardener...',
        },
    },
    {
        act: 4,
        intro: {
            nl: "👸 De koningin zegt: 'Waarom is het eten nog niet klaar? Kijk even in de keuken.' Je kijkt, en je komt terug naar haar",
            en: "The queen says: 'Why isn't the food ready yet? Go and check the kitchen.' You look, and you come back to her",
        },
        questions: [
            {
                nl: '🕵️ Jouw kok is nog bezig, majesteit.',
                en: 'Your cook is still busy, majesty.',
            },
            {nl: '🕵️ Uw kok is nog bezig, majesteit.', en: 'Your cook is still busy, majesty.'},
        ],
        solution: '🕵️ Uw kok is nog bezig, majesteit.',
        explanation: {
            nl: 'Je praat tegen de koningin, dus uw voor de kok: de beleefde vorm blijft, ook als het over iemand anders gaat.',
            en: "You're speaking to the queen, so use uw for the cook: the formal form stays even when talking about someone else.",
        },
        answer: {
            nl: '👸 Goed, dan wacht ik nog even in de eetkamer.',
            en: 'Good, then I will wait a little longer in the dining room.',
        },
    },
    {
        act: 5,
        intro: {
            nl: '🕵️ De butler kijkt schuldig. Hij is vergeten het eten te bestellen, en iedereen heeft honger. Je kent hem goed van vandaag en je praat met hem',
            en: 'The butler looks guilty. He forgot to order the food, and everyone is hungry. You know him well from today and you talk to him',
        },
        questions: [
            {
                nl: '🕵️ Je hebt het eten vergeten!',
                en: 'You forgot the food!',
            },
            {nl: '🕵️ Jij hebt het eten vergeten!', en: 'You forgot the food!'},
        ],
        solution: '🕵️ Jij hebt het eten vergeten!',
        explanation: {
            nl: 'Jij is benadrukt en informeel: je roept de butler ter verantwoording. Anders dan bij de koningin spreek je hem informeel aan, omdat jullie elkaar kennen.',
            en: "Jij is stressed and informal: you're calling out the butler. Unlike with the queen, you address him informally because you know each other.",
        },
        answer: {
            nl: '🤵 Sorry! Ik bestel meteen frikandellen met stroopwafel voor iedereen.',
            en: 'Sorry! I will order frikandellen with stroopwafel for everyone right away.',
        },
    },
]
