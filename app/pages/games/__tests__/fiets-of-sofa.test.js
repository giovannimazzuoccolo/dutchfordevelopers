import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { useNuxtApp } from "#app";
import { createPinia, setActivePinia } from "pinia";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import FietsOfSofaPage from "~/pages/games/fiets-of-sofa.vue";
import { REQUEST_STATUS } from "~/enums/serverRequests";
import { useScores } from "~/store/scores";
import { useUsers } from "~/store/users";
import { fietsOfSofaSentences } from "~/data/fietsOfSofa";
import { INPUT_LOCK_MS, TYPING_MS } from "~/utils/fietsOfSofa";

const UIButtonStub = {
  props: ["disabled"],
  emits: ["click"],
  template: `<button type="button" :disabled="disabled" @click="!disabled && $emit('click')"><slot /></button>`,
};

const stubs = {
  SharedContainer: { template: "<div><slot /></div>" },
  UITitle: { template: "<h1><slot /></h1>" },
  UIAccordion: { template: "<div />" },
  NuxtLink: { template: "<a><slot /></a>" },
  UIButton: UIButtonStub,
};

const choiceNames = {
  fiets: "Fiets: cycling weather",
  sofa: "Sofa: stay inside",
};

function stubReducedMotion(reduced) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query) => ({
      matches: reduced && String(query).includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

const originalSpeechDescriptor = Object.getOwnPropertyDescriptor(
  window,
  "speechSynthesis",
);

function stubSpeechSynth(initialVoices = [{ lang: "en-US" }, { lang: "nl-NL" }]) {
  const spoken = [];
  const listeners = {};
  let currentVoices = initialVoices;
  const synth = {
    cancel: vi.fn(),
    speak: vi.fn((utterance) => spoken.push(utterance)),
    getVoices: vi.fn(() => currentVoices),
    addEventListener: vi.fn((event, callback) => {
      listeners[event] = callback;
    }),
    removeEventListener: vi.fn(),
  };
  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    value: synth,
  });
  class FakeUtterance {
    constructor(text) {
      this.text = text;
      this.lang = "";
      this.voice = null;
      this.rate = 1;
      this.pitch = 1;
    }
  }
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  return {
    synth,
    spoken,
    setVoices(nextVoices) {
      currentVoices = nextVoices;
      listeners.voiceschanged?.();
    },
  };
}

async function mountPage({
  loggedIn = false,
  attachTo,
  getBestScore,
  saveScore,
  reducedMotion = true,
} = {}) {
  stubReducedMotion(reducedMotion);
  const pinia = createPinia();
  setActivePinia(pinia);
  useUsers().userInfo = loggedIn ? { user: { id: "u1" } } : null;
  const scores = useScores();
  scores.getScoreByGameAndCurrentUser = vi.fn(
    getBestScore ??
      (async () => {
        throw new Error("unexpected getScoreByGameAndCurrentUser");
      }),
  );
  scores.saveScore = vi.fn(
    saveScore ??
      (async () => {
        throw new Error("unexpected saveScore");
      }),
  );
  const wrapper = await mountSuspended(FietsOfSofaPage, {
    ...(attachTo ? { attachTo } : {}),
    global: { plugins: [pinia], stubs },
  });
  return { wrapper, scores };
}

function sentenceOnScreen(wrapper) {
  const card = wrapper.get('[data-testid="sentence-card"]').text();
  return fietsOfSofaSentences.find((s) => card.includes(s.dutchSentence));
}

async function choose(wrapper, answer, advanceLock = true) {
  const label = choiceNames[answer];
  const button = wrapper
    .findAll("button")
    .find((b) => b.attributes("aria-label") === label);
  await button.trigger("click");
  await vi.advanceTimersByTimeAsync(
    advanceLock ? Math.max(INPUT_LOCK_MS, TYPING_MS) + 5 : 0,
  );
}

function findButton(wrapper, text) {
  return wrapper.findAll("button").find((b) => b.text().trim() === text);
}

async function playAllCorrect(wrapper) {
  for (let i = 0; i < 10; i++) {
    const sentence = sentenceOnScreen(wrapper);
    await choose(wrapper, sentence.answer);
  }
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  if (originalSpeechDescriptor) {
    Object.defineProperty(window, "speechSynthesis", originalSpeechDescriptor);
  } else {
    delete window.speechSynthesis;
  }
});

describe("Fiets of Sofa page", () => {
  it("reuses the server-seeded round during hydration instead of rebuilding a random one", async () => {
    const seededRound = fietsOfSofaSentences.slice(0, 10);
    let nuxtAppRef;
    let previousRound;
    const SeededPage = defineComponent({
      setup() {
        nuxtAppRef = useNuxtApp();
        previousRound = nuxtAppRef.payload.state["$sfiets-of-sofa-round"];
        nuxtAppRef.payload.state["$sfiets-of-sofa-round"] = [...seededRound];
        return () => h(FietsOfSofaPage);
      },
    });
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
    stubReducedMotion(true);
    const pinia = createPinia();
    setActivePinia(pinia);
    useUsers().userInfo = null;

    const wrapper = await mountSuspended(SeededPage, {
      global: { plugins: [pinia], stubs },
    });
    randomSpy.mockRestore();

    expect(sentenceOnScreen(wrapper).dutchSentence).toBe(
      seededRound[0].dutchSentence,
    );

    wrapper.unmount();
    if (previousRound === undefined) {
      delete nuxtAppRef.payload.state["$sfiets-of-sofa-round"];
    } else {
      nuxtAppRef.payload.state["$sfiets-of-sofa-round"] = previousRound;
    }
  });

  it("animates the sentence like a WhatsApp message and ignores choices until it is revealed", async () => {
    const { wrapper } = await mountPage({ reducedMotion: false });

    expect(
      wrapper.findAll(
        '[data-testid="sentence-card"] [class*="animate-bounce"]',
      ),
    ).toHaveLength(3);
    expect(wrapper.get('[role="group"]').classes()).toContain(
      "pointer-events-none",
    );

    const first = sentenceOnScreen(wrapper);
    await wrapper
      .findAll("button")
      .find((b) => b.attributes("aria-label") === choiceNames[first.answer])
      .trigger("click");
    expect(wrapper.text()).toContain("Sentence: 1 / 10");

    await new Promise((resolve) => setTimeout(resolve, TYPING_MS + 80));
    expect(
      wrapper.findAll(
        '[data-testid="sentence-card"] [class*="animate-bounce"]',
      ),
    ).toHaveLength(0);
    expect(wrapper.get('[role="group"]').classes()).not.toContain(
      "pointer-events-none",
    );
    expect(
      wrapper.get('[data-testid="speech-bubble-text"]').classes(),
    ).toContain("speech-text-in");

    const second = sentenceOnScreen(wrapper);
    await wrapper
      .findAll("button")
      .find((b) => b.attributes("aria-label") === choiceNames[second.answer])
      .trigger("click");
    expect(wrapper.text()).toContain("Sentence: 2 / 10");
    expect(
      wrapper.findAll(
        '[data-testid="sentence-card"] [class*="animate-bounce"]',
      ),
    ).toHaveLength(3);

    const third = sentenceOnScreen(wrapper);
    await wrapper
      .findAll("button")
      .find((b) => b.attributes("aria-label") === choiceNames[third.answer])
      .trigger("click");
    expect(wrapper.text()).toContain("Sentence: 2 / 10");
    wrapper.unmount();
  });

  it("shows the sender emoji prop and reads the sentence aloud in Dutch on audio click", async () => {
    const { synth, spoken } = stubSpeechSynth();
    const { wrapper } = await mountPage();
    const sentence = sentenceOnScreen(wrapper);

    const avatar = wrapper.get('[data-testid="sentence-card"] > .rounded-full');
    expect(avatar.text()).toBe("👨");

    const audioButton = wrapper.get(
      'button[aria-label="Listen to the sentence in Dutch"]',
    );
    await audioButton.trigger("click");

    expect(synth.cancel).toHaveBeenCalled();
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(spoken[0].text).toBe(sentence.dutchSentence);
    expect(spoken[0].lang).toBe("nl-NL");
    expect(spoken[0].voice?.lang).toBe("nl-NL");
    wrapper.unmount();
  });

  it("hides the audio button until a Dutch voice is loaded", async () => {
    const speech = stubSpeechSynth([{ name: "Samantha", lang: "en-US" }]);
    const { wrapper } = await mountPage();

    const selector =
      'button[aria-label="Listen to the sentence in Dutch"]';
    expect(wrapper.find(selector).exists()).toBe(false);

    speech.setVoices([{ name: "Samantha", lang: "en-US" }]);
    await nextTick();
    expect(wrapper.find(selector).exists()).toBe(false);

    speech.setVoices([
      { name: "Xander", lang: "nl-NL" },
      { name: "Ellen", lang: "nl-BE" },
    ]);
    await nextTick();
    expect(wrapper.find(selector).exists()).toBe(true);

    await wrapper.get(selector).trigger("click");
    expect(speech.spoken[0].voice?.name).toBe("Xander");
    wrapper.unmount();
  });

  it("plays a logged-out full round and shows the 10th feedback in the end screen", async () => {
    const { wrapper, scores } = await mountPage();

    expect(wrapper.text()).toContain("Sentence: 1 / 10");
    expect(wrapper.text()).toContain("Score: 0");
    expect(wrapper.text().toLowerCase()).not.toContain("streak");
    expect(wrapper.get('[data-testid="sentence-card"]').text()).not.toContain(
      "👋",
    );
    expect(sentenceOnScreen(wrapper)).toBeTruthy();
    expect(wrapper.find('[data-testid="previous-sentence"]').exists()).toBe(
      false,
    );
    const liveRegion = wrapper.get('[data-testid="answer-live-region"]');
    expect(liveRegion.attributes("aria-live")).toBe("polite");
    expect(
      liveRegion.find('[data-testid="previous-sentence"]').exists(),
    ).toBe(false);
    expect(wrapper.text()).not.toMatch(/[—–]/);

    vi.useFakeTimers();
    let lastSentence;
    let lastWasCorrect = false;

    for (let i = 0; i < 10; i++) {
      const sentence = sentenceOnScreen(wrapper);
      expect(sentence).toBeTruthy();
      lastSentence = sentence;
      const wantCorrect = i !== 4;
      lastWasCorrect = wantCorrect;
      const guess = wantCorrect
        ? sentence.answer
        : sentence.answer === "fiets"
          ? "sofa"
          : "fiets";

      await choose(wrapper, guess);

      if (i < 9) {
        expect(
          wrapper.find(
            '[data-testid="answer-live-region"] [data-testid="previous-sentence"]',
          ).exists(),
        ).toBe(true);
        const panel = wrapper.get('[data-testid="previous-sentence"]');
        expect(panel.text()).toContain(sentence.translation);
        expect(panel.text()).toContain(sentence.explanation);
        expect(panel.text()).toContain(wantCorrect ? "Correct" : "Not quite");
      }
    }

    const dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("Gefeliciteerd");
    expect(dialog.text()).toContain("You got 9 out of 10 right.");
    expect(dialog.text()).not.toContain("Play Fiets of Sofa");
    expect(dialog.find('[data-testid="result-trail"]').exists()).toBe(false);
    expect(dialog.text()).not.toContain("Copy result");
    expect(dialog.findAll("button").map((b) => b.text().trim())).toEqual([
      "Try again",
    ]);
    expect(dialog.text().toLowerCase()).not.toContain("streak");
    expect(dialog.text()).not.toMatch(/[—–]/);

    const lastFeedback = wrapper.get('[data-testid="previous-sentence"]');
    expect(lastFeedback.text()).toContain("Last sentence");
    expect(lastFeedback.text()).toContain(lastSentence.translation);
    expect(lastFeedback.text()).toContain(lastSentence.explanation);
    expect(lastFeedback.text()).toContain(lastWasCorrect ? "✓" : "✗");
    expect(lastFeedback.text()).toContain(
      lastWasCorrect ? "Correct" : "Not quite",
    );

    expect(dialog.text()).toContain("Log in");
    expect(dialog.text()).toContain("to save your score!");
    expect(findButton(wrapper, "Save")).toBeUndefined();
    expect(scores.getScoreByGameAndCurrentUser).not.toHaveBeenCalled();
    expect(scores.saveScore).not.toHaveBeenCalled();
  });

  it("ignores a rapid second choice during the input lock, returns focus on Try again and resets", async () => {
    const { wrapper } = await mountPage({ attachTo: document.body });
    vi.useFakeTimers();

    const first = sentenceOnScreen(wrapper);
    await choose(wrapper, first.answer, false);

    const second = sentenceOnScreen(wrapper);
    expect(second.dutchSentence).not.toBe(first.dutchSentence);
    const lockedGuess = second.answer === "fiets" ? "sofa" : "fiets";
    await choose(wrapper, lockedGuess, false);

    expect(wrapper.text()).toContain("Sentence: 2 / 10");
    expect(wrapper.text()).toContain("Score: 1");
    const panel = wrapper.get('[data-testid="previous-sentence"]');
    expect(panel.text()).toContain(first.translation);
    expect(panel.text()).not.toContain(second.translation);

    await vi.advanceTimersByTimeAsync(INPUT_LOCK_MS + 5);
    await choose(wrapper, second.answer);
    expect(wrapper.text()).toContain("Sentence: 3 / 10");
    expect(wrapper.text()).toContain("Score: 2");

    for (let i = 0; i < 8; i++) {
      const sentence = sentenceOnScreen(wrapper);
      await choose(wrapper, sentence.answer);
    }

    expect(wrapper.find('[role="dialog"]').exists()).toBe(true);
    await findButton(wrapper, "Try again").trigger("click");
    await vi.advanceTimersByTimeAsync(0);

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("Sentence: 1 / 10");
    expect(wrapper.text()).toContain("Score: 0");
    expect(wrapper.text().toLowerCase()).not.toContain("streak");
    expect(wrapper.find('[data-testid="previous-sentence"]').exists()).toBe(
      false,
    );
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      choiceNames.fiets,
    );
    wrapper.unmount();
  });

  it("saves only once on double click and ignores a pending save after Try again", async () => {
    let resolvePost;
    const postDeferred = new Promise((resolve) => {
      resolvePost = resolve;
    });
    let scoresStore;
    const getBestScore = vi.fn(async () => {
      scoresStore.request = REQUEST_STATUS.LOADING;
      scoresStore.request = REQUEST_STATUS.SUCCESS;
      return [{ id: "score-1", score: "3" }];
    });
    const saveScore = vi.fn(async () => {
      scoresStore.request = REQUEST_STATUS.LOADING;
      await postDeferred;
      scoresStore.request = REQUEST_STATUS.SUCCESS;
    });

    const { wrapper, scores } = await mountPage({
      loggedIn: true,
      getBestScore,
      saveScore,
    });
    scoresStore = scores;
    vi.useFakeTimers();

    await playAllCorrect(wrapper);
    expect(wrapper.get('[role="dialog"]').text()).toContain(
      "Your best score is 3 out of 10.",
    );

    const save = findButton(wrapper, "Save");
    expect(save).toBeTruthy();
    await save.trigger("click");
    await save.trigger("click");
    await vi.advanceTimersByTimeAsync(0);
    expect(saveScore).toHaveBeenCalledTimes(1);
    const saving = wrapper
      .findAll("button")
      .find((b) => b.text().includes("Saving"));
    expect(saving).toBeTruthy();
    expect(saving.attributes("disabled")).toBeDefined();

    await findButton(wrapper, "Try again").trigger("click");
    await vi.advanceTimersByTimeAsync(0);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("Sentence: 1 / 10");

    resolvePost();
    await vi.advanceTimersByTimeAsync(0);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("Score: 0");

    await playAllCorrect(wrapper);
    const dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("You got 10 out of 10 right.");
    expect(dialog.text()).not.toContain("Saved!");
    const secondSave = findButton(wrapper, "Save");
    expect(secondSave).toBeTruthy();
    await secondSave.trigger("click");
    await vi.advanceTimersByTimeAsync(0);
    expect(saveScore).toHaveBeenCalledTimes(2);
    expect(wrapper.get('[role="dialog"]').text()).toContain("Saved!");
  });

  it("waits for the logged-in best-score lookup before saving an update to the existing row", async () => {
    let resolveScores;
    const scoresDeferred = new Promise((resolve) => {
      resolveScores = resolve;
    });
    let scoresStore;
    const getBestScore = vi.fn(async () => {
      scoresStore.request = REQUEST_STATUS.LOADING;
      const rows = await scoresDeferred;
      scoresStore.request = REQUEST_STATUS.SUCCESS;
      return rows;
    });
    const saveScore = vi.fn(async () => {
      scoresStore.request = REQUEST_STATUS.LOADING;
      scoresStore.request = REQUEST_STATUS.SUCCESS;
    });

    const { wrapper, scores } = await mountPage({
      loggedIn: true,
      getBestScore,
      saveScore,
    });
    scoresStore = scores;
    vi.useFakeTimers();

    await playAllCorrect(wrapper);

    let dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("Checking your best score…");
    expect(findButton(wrapper, "Save")).toBeUndefined();

    resolveScores([{ id: "score-1", score: "4" }]);
    await vi.advanceTimersByTimeAsync(0);

    dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("Your best score is 4 out of 10.");
    const save = findButton(wrapper, "Save");
    expect(save).toBeTruthy();

    await save.trigger("click");
    await vi.advanceTimersByTimeAsync(0);

    expect(saveScore).toHaveBeenCalledWith(
      "games/fiets-of-sofa",
      10,
      "score-1",
    );
    expect(wrapper.get('[role="dialog"]').text()).toContain("Saved!");
    expect(findButton(wrapper, "Save")).toBeUndefined();
  });

  it("hides Save when the logged-in best-score lookup fails and creates a row after Retry", async () => {
    let scoresStore;
    let getAttempts = 0;
    const getBestScore = vi.fn(async () => {
      getAttempts += 1;
      scoresStore.request = REQUEST_STATUS.LOADING;
      if (getAttempts === 1) {
        scoresStore.request = REQUEST_STATUS.ERROR;
        return [];
      }
      scoresStore.request = REQUEST_STATUS.SUCCESS;
      return [];
    });
    const saveScore = vi.fn(async () => {
      scoresStore.request = REQUEST_STATUS.LOADING;
      scoresStore.request = REQUEST_STATUS.SUCCESS;
    });

    const { wrapper, scores } = await mountPage({
      loggedIn: true,
      getBestScore,
      saveScore,
    });
    scoresStore = scores;
    vi.useFakeTimers();

    await playAllCorrect(wrapper);

    let dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("Couldn't check your best score.");
    expect(findButton(wrapper, "Save")).toBeUndefined();
    const retry = findButton(wrapper, "Retry");
    expect(retry).toBeTruthy();

    await retry.trigger("click");
    await vi.advanceTimersByTimeAsync(0);

    dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("No saved score yet.");
    const save = findButton(wrapper, "Save");
    expect(save).toBeTruthy();

    await save.trigger("click");
    await vi.advanceTimersByTimeAsync(0);

    expect(saveScore).toHaveBeenCalledWith(
      "games/fiets-of-sofa",
      10,
      undefined,
    );
    expect(wrapper.get('[role="dialog"]').text()).toContain("Saved!");
  });
});
