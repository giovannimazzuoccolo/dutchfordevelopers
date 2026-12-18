const FEMALE_DUTCH_VOICE_HINTS = [
    "colette",
    "fenna",
    "saskia",
    "ellen",
    "lotte",
    "femke",
    "sara",
    "sanne",
    "marieke",
    "charline",
    "linda",
    "monica",
    "ester",
    "google",
];

const MALE_DUTCH_VOICE_HINTS = [
    "maarten",
    "xander",
    "frank",
    "willem",
    "bart",
    "arnaud",
    "bram",
    "daan",
];

export function speak(text: string, voice: SpeechSynthesisVoice[]) {
    let speak = new SpeechSynthesisUtterance(text)
    speak.voice = voice[0]
    speak.rate = 0.8
    window.speechSynthesis.speak(speak)
}

function dutchVoiceScore(voice: SpeechSynthesisVoice): number | null {
    const lang = (voice.lang || "").toLowerCase();
    if (!lang.startsWith("nl")) return null;

    const name = (voice.name || "").toLowerCase();
    let score = lang === "nl-nl" ? 20 : 10;
    if (MALE_DUTCH_VOICE_HINTS.some((hint) => name.includes(hint))) {
        score += 100;
    }
    if (FEMALE_DUTCH_VOICE_HINTS.some((hint) => name.includes(hint))) {
        score -= 100;
    }
    return score;
}

export function pickDutchVoice(
    voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
    return (
        voices
            .map((voice) => ({ voice, score: dutchVoiceScore(voice) }))
            .filter(
                (entry): entry is { voice: SpeechSynthesisVoice; score: number } =>
                    entry.score !== null,
            )
            .sort((a, b) => b.score - a.score)[0]?.voice ?? null
    );
}

export function speakDutch(
    text: string,
    voices: SpeechSynthesisVoice[] = [],
): boolean {
    if (typeof window === "undefined" || !window.speechSynthesis) return false;

    const synth = window.speechSynthesis;
    const available = voices.length ? voices : (synth.getVoices?.() ?? []);
    const dutchVoice = pickDutchVoice(available);
    if (!dutchVoice) return false;

    const selectedName = (dutchVoice.name || "").toLowerCase();
    const isFemaleOnlyVoice =
        FEMALE_DUTCH_VOICE_HINTS.some((hint) => selectedName.includes(hint)) &&
        !MALE_DUTCH_VOICE_HINTS.some((hint) => selectedName.includes(hint));

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = dutchVoice;
    utterance.lang = dutchVoice.lang;
    utterance.rate = 0.85;
    utterance.pitch = isFemaleOnlyVoice ? 0.85 : 1;

    synth.cancel();
    synth.speak(utterance);
    return true;
}
