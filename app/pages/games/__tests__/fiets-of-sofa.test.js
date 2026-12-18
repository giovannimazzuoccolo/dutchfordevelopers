import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";
import { useNuxtApp } from "#app";
import { createPinia, setActivePinia } from "pinia";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import FietsOfSofaPage from "~/pages/games/fiets-of-sofa.vue";
import { useUsers } from "~/store/users";
import { fietsOfSofaSentences } from "~/data/fietsOfSofa";
import { CHOICE_EMOJI, INPUT_LOCK_MS } from "~/utils/fietsOfSofa";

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

async function mountPage({ loggedIn = false, fetchImpl, attachTo } = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);
  useUsers().userInfo = loggedIn ? { user: { id: "u1" } } : null;
  const fetchMock =
    fetchImpl ??
    vi.fn(async () => {
      throw new Error("unexpected fetch");
    });
  vi.stubGlobal("$fetch", fetchMock);
  const wrapper = await mountSuspended(FietsOfSofaPage, {
    ...(attachTo ? { attachTo } : {}),
    global: { plugins: [pinia], stubs },
  });
  return { wrapper, fetchMock };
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
  await vi.advanceTimersByTimeAsync(advanceLock ? INPUT_LOCK_MS + 5 : 0);
}

function findButton(wrapper, text) {
  return wrapper.findAll("button").find((b) => b.text().trim() === text);
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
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
    const pinia = createPinia();
    setActivePinia(pinia);
    useUsers().userInfo = null;
    vi.stubGlobal(
      "$fetch",
      vi.fn(async () => {
        throw new Error("unexpected fetch");
      }),
    );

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

  it("plays a logged-out full round and shows the 10th feedback in the end screen", async () => {
    const { wrapper, fetchMock } = await mountPage();

    expect(wrapper.text()).toContain("Sentence: 1 / 10");
    expect(wrapper.text()).toContain("Score: 0");
    expect(wrapper.text().toLowerCase()).not.toContain("streak");
    expect(wrapper.get('[data-testid="sentence-card"]').text()).not.toContain("👋");
    expect(sentenceOnScreen(wrapper)).toBeTruthy();
    expect(wrapper.find('[data-testid="previous-sentence"]').exists()).toBe(false);
    const liveRegion = wrapper.get('[data-testid="answer-live-region"]');
    expect(liveRegion.attributes("aria-live")).toBe("polite");
    expect(liveRegion.find('[data-testid="previous-sentence"]').exists()).toBe(false);
    expect(wrapper.text()).not.toMatch(/[—–]/);

    vi.useFakeTimers();
    const expectedGuesses = [];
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
      expectedGuesses.push(guess);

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

    const trail = expectedGuesses.map((g) => CHOICE_EMOJI[g]).join("");
    const dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("Gefeliciteerd");
    expect(dialog.text()).toContain("You got 9 out of 10 right.");
    expect(dialog.text()).toContain(trail);
    expect(dialog.text().toLowerCase()).not.toContain("streak");
    expect(dialog.text()).not.toMatch(/[—–]/);

    const lastFeedback = wrapper.get('[data-testid="previous-sentence"]');
    expect(lastFeedback.text()).toContain("Last sentence");
    expect(lastFeedback.text()).toContain(lastSentence.translation);
    expect(lastFeedback.text()).toContain(lastSentence.explanation);
    expect(lastFeedback.text()).toContain(lastWasCorrect ? "✓" : "✗");
    expect(lastFeedback.text()).toContain(lastWasCorrect ? "Correct" : "Not quite");

    expect(dialog.text()).toContain("Log in");
    expect(dialog.text()).toContain("to save your score!");
    expect(findButton(wrapper, "Save")).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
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
    expect(wrapper.find('[data-testid="previous-sentence"]').exists()).toBe(false);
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
    let postCount = 0;
    const fetchMock = vi.fn(async (url, options) => {
      if (url === "/api/auth/session") return { user: { id: "u1" } };
      if (String(url).startsWith("/api/scores?")) {
        return { success: true, data: [{ id: "score-1", score: "3" }] };
      }
      if (url === "/api/scores" && options?.method === "POST") {
        postCount += 1;
        return postDeferred;
      }
      throw new Error(`unexpected fetch: ${url}`);
    });

    const { wrapper } = await mountPage({
      loggedIn: true,
      fetchImpl: fetchMock,
    });
    vi.useFakeTimers();

    const playAllCorrect = async () => {
      for (let i = 0; i < 10; i++) {
        const sentence = sentenceOnScreen(wrapper);
        await choose(wrapper, sentence.answer);
      }
    };

    await playAllCorrect();
    expect(wrapper.get('[role="dialog"]').text()).toContain(
      "Your best score is 3 out of 10.",
    );

    const save = findButton(wrapper, "Save");
    expect(save).toBeTruthy();
    await save.trigger("click");
    await save.trigger("click");
    await vi.advanceTimersByTimeAsync(0);
    expect(postCount).toBe(1);
    const saving = wrapper
      .findAll("button")
      .find((b) => b.text().includes("Saving"));
    expect(saving).toBeTruthy();
    expect(saving.attributes("disabled")).toBeDefined();

    await findButton(wrapper, "Try again").trigger("click");
    await vi.advanceTimersByTimeAsync(0);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("Sentence: 1 / 10");

    resolvePost({ success: true });
    await vi.advanceTimersByTimeAsync(0);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("Score: 0");

    await playAllCorrect();
    const dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("You got 10 out of 10 right.");
    expect(dialog.text()).not.toContain("Saved!");
    const secondSave = findButton(wrapper, "Save");
    expect(secondSave).toBeTruthy();
    await secondSave.trigger("click");
    await vi.advanceTimersByTimeAsync(0);
    expect(postCount).toBe(2);
    expect(wrapper.get('[role="dialog"]').text()).toContain("Saved!");
  });

  it("waits for the logged-in best-score lookup before saving an update to the existing row", async () => {
    let resolveScores;
    const scoresDeferred = new Promise((resolve) => {
      resolveScores = resolve;
    });
    const fetchMock = vi.fn(async (url, options) => {
      if (url === "/api/auth/session") return { user: { id: "u1" } };
      if (String(url).startsWith("/api/scores?")) return scoresDeferred;
      if (url === "/api/scores" && options?.method === "POST") {
        return { success: true };
      }
      throw new Error(`unexpected fetch: ${url}`);
    });

    const { wrapper } = await mountPage({
      loggedIn: true,
      fetchImpl: fetchMock,
    });
    vi.useFakeTimers();

    for (let i = 0; i < 10; i++) {
      const sentence = sentenceOnScreen(wrapper);
      await choose(wrapper, sentence.answer);
    }

    let dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("Checking your best score…");
    expect(findButton(wrapper, "Save")).toBeUndefined();

    resolveScores({
      success: true,
      data: [{ id: "score-1", score: "4" }],
    });
    await vi.advanceTimersByTimeAsync(0);

    dialog = wrapper.get('[role="dialog"]');
    expect(dialog.text()).toContain("Your best score is 4 out of 10.");
    const save = findButton(wrapper, "Save");
    expect(save).toBeTruthy();

    await save.trigger("click");
    await vi.advanceTimersByTimeAsync(0);

    const postCall = fetchMock.mock.calls.find(
      ([url, options]) => url === "/api/scores" && options?.method === "POST",
    );
    expect(postCall[1].body).toEqual({
      gameRoute: "games/fiets-of-sofa",
      score: 10,
      id: "score-1",
    });
    expect(wrapper.get('[role="dialog"]').text()).toContain("Saved!");
    expect(findButton(wrapper, "Save")).toBeUndefined();
  });

  it("hides Save when the logged-in best-score lookup fails and creates a row after Retry", async () => {
    let getAttempts = 0;
    const fetchMock = vi.fn(async (url, options) => {
      if (url === "/api/auth/session") return { user: { id: "u1" } };
      if (String(url).startsWith("/api/scores?")) {
        getAttempts += 1;
        if (getAttempts === 1) throw new Error("lookup failed");
        return { success: true, data: [] };
      }
      if (url === "/api/scores" && options?.method === "POST") {
        return { success: true };
      }
      throw new Error(`unexpected fetch: ${url}`);
    });

    const { wrapper } = await mountPage({
      loggedIn: true,
      fetchImpl: fetchMock,
    });
    vi.useFakeTimers();

    for (let i = 0; i < 10; i++) {
      const sentence = sentenceOnScreen(wrapper);
      await choose(wrapper, sentence.answer);
    }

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

    const postCall = fetchMock.mock.calls.find(
      ([url, options]) => url === "/api/scores" && options?.method === "POST",
    );
    expect(postCall[1].body).toEqual({
      gameRoute: "games/fiets-of-sofa",
      score: 10,
    });
    expect("id" in postCall[1].body).toBe(false);
    expect(wrapper.get('[role="dialog"]').text()).toContain("Saved!");
  });
});
