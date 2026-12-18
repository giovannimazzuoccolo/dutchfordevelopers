import { afterEach, describe, expect, it, vi } from "vitest";
import { speakDutch } from "../tts";

class FakeUtterance {
  text: string;
  lang = "";
  voice: SpeechSynthesisVoice | null = null;
  rate = 1;

  constructor(text: string) {
    this.text = text;
  }
}

const originalSpeech = Object.getOwnPropertyDescriptor(window, "speechSynthesis");

function stubSynth(voices: Partial<SpeechSynthesisVoice>[] = []) {
  const spoken: FakeUtterance[] = [];
  const synth = {
    cancel: vi.fn(),
    speak: vi.fn((utterance: FakeUtterance) => spoken.push(utterance)),
    getVoices: vi.fn(() => voices as SpeechSynthesisVoice[]),
  };
  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    value: synth,
  });
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  return { synth, spoken };
}

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalSpeech) {
    Object.defineProperty(window, "speechSynthesis", originalSpeech);
  } else {
    delete (window as unknown as { speechSynthesis?: unknown }).speechSynthesis;
  }
});

describe("speakDutch", () => {
  it("prefers an nl-NL voice, sets Dutch language and cancels previous speech", () => {
    const voices = [
      { lang: "en-US" },
      { lang: "nl-BE" },
      { lang: "nl-NL" },
    ] as SpeechSynthesisVoice[];
    const { synth, spoken } = stubSynth(voices);

    expect(speakDutch("Hoi Daan", voices)).toBe(true);
    expect(synth.cancel).toHaveBeenCalledTimes(1);
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(spoken[0].text).toBe("Hoi Daan");
    expect(spoken[0].lang).toBe("nl-NL");
    expect(spoken[0].voice?.lang).toBe("nl-NL");
    expect(spoken[0].rate).toBe(0.85);
  });

  it("falls back to any Dutch voice and reads getVoices when none are passed", () => {
    const { synth, spoken } = stubSynth([{ lang: "en-US" }, { lang: "nl-BE" }]);

    expect(speakDutch("Hoi Daan")).toBe(true);
    expect(synth.getVoices).toHaveBeenCalled();
    expect(spoken[0].voice?.lang).toBe("nl-BE");
    expect(spoken[0].lang).toBe("nl-BE");
  });

  it("sets nl-NL when no Dutch voice is available", () => {
    const { spoken } = stubSynth([{ lang: "en-US" }]);

    speakDutch("Hoi Daan");

    expect(spoken[0].voice).toBeNull();
    expect(spoken[0].lang).toBe("nl-NL");
  });

  it("does nothing when speechSynthesis is unavailable", () => {
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: undefined,
    });
    vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);

    expect(speakDutch("Hoi Daan")).toBe(false);
  });
});
