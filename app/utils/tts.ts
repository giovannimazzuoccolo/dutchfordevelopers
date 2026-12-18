export function speak(text: string, voice: SpeechSynthesisVoice[]) {
    let speak = new SpeechSynthesisUtterance(text)
    speak.voice = voice[0]
    speak.rate = 0.8
    window.speechSynthesis.speak(speak)
}

export function speakDutch(
    text: string,
    voices: SpeechSynthesisVoice[] = [],
): boolean {
    if (typeof window === "undefined" || !window.speechSynthesis) return false;

    const synth = window.speechSynthesis;
    const available = voices.length ? voices : (synth.getVoices?.() ?? []);
    const normalized = available.map((voice) => ({
        voice,
        lang: (voice.lang || "").toLowerCase(),
    }));
    const dutchVoice =
        normalized.find((item) => item.lang === "nl-nl")?.voice ??
        normalized.find((item) => item.lang.startsWith("nl"))?.voice;

    const utterance = new SpeechSynthesisUtterance(text);
    if (dutchVoice) utterance.voice = dutchVoice;
    utterance.lang = dutchVoice?.lang || "nl-NL";
    utterance.rate = 0.85;

    synth.cancel();
    synth.speak(utterance);
    return true;
}
