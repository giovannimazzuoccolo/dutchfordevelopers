import { afterEach, describe, expect, it, vi } from "vitest";
import { pickDutchVoice, speakDutch } from "../tts";

class FakeUtterance {
  text: string;
  lang = "";
  voice: SpeechSynthesisVoice | null = null;
  rate = 1;
  pitch = 1;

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

  it("prefers a male Dutch voice over a female Dutch voice", () => {
    const xander = { name: "Xander", lang: "nl-NL" } as SpeechSynthesisVoice;
    const ellen = { name: "Ellen", lang: "nl-BE" } as SpeechSynthesisVoice;
    const { spoken } = stubSynth([ellen, xander]);

    speakDutch("Hoi Daan", [ellen, xander]);

    expect(spoken[0].voice?.name).toBe("Xander");
    expect(spoken[0].voice?.lang).toBe("nl-NL");
    expect(spoken[0].lang).toBe("nl-NL");
    expect(spoken[0].pitch).toBe(1);
  });

  it("ranks a male Dutch voice above a female nl-NL voice", () => {
    const maarten = { name: "Maarten", lang: "nl-BE" } as SpeechSynthesisVoice;
    const fenna = { name: "Fenna", lang: "nl-NL" } as SpeechSynthesisVoice;
    const { spoken } = stubSynth([fenna, maarten]);

    speakDutch("Hoi Daan", [fenna, maarten]);

    expect(spoken[0].voice?.name).toBe("Maarten");
  });

  it("lowers pitch when only a female Dutch voice is available", () => {
    const ellen = { name: "Ellen", lang: "nl-BE" } as SpeechSynthesisVoice;
    const { spoken } = stubSynth([ellen]);

    speakDutch("Hoi Daan", [ellen]);

    expect(spoken[0].voice?.name).toBe("Ellen");
    expect(spoken[0].pitch).toBeLessThan(1);
  });

  it("returns no voice when none of the available voices is Dutch", () => {
    const voices = [
      { name: "Samantha", lang: "en-US" },
      { name: "Daniel", lang: "en-GB" },
    ] as SpeechSynthesisVoice[];

    expect(pickDutchVoice(voices)).toBeNull();
  });

  it("returns false without speaking when no Dutch voice is available", () => {
    const { synth } = stubSynth([{ lang: "en-US" }]);

    expect(speakDutch("Hoi Daan")).toBe(false);
    expect(synth.cancel).not.toHaveBeenCalled();
    expect(synth.speak).not.toHaveBeenCalled();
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
