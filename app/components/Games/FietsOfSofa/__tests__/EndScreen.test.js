import { nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import EndScreen from "../EndScreen.vue";

const stubs = {
  UIButton: {
    props: ["disabled"],
    emits: ["click"],
    template: `<button type="button" :disabled="disabled" @click="!disabled && $emit('click')"><slot /></button>`,
  },
  NuxtLink: { template: "<a><slot /></a>" },
};
const baseProps = {
  score: 9,
  total: 10,
  lastSentence: {
    dutchSentence: "Hoi Daan, prima fietsweer vandaag, hè?",
    translation: "Hi Daan, perfect cycling weather today, isn't it?",
    answer: "fiets",
    explanation: "Dry and calm, ideal cycling weather.",
  },
  lastGuess: "fiets",
  lastCorrect: true,
  isLoggedIn: false,
  bestStatus: "not-needed",
  pastScore: 0,
  hasPastScore: false,
  saved: false,
  saving: false,
};

function mountEndScreen(props = {}, options = {}) {
  return mountSuspended(EndScreen, {
    props: { ...baseProps, ...props },
    ...options,
    global: { stubs },
  });
}

function button(wrapper, text) {
  return wrapper.findAll("button").find((b) => b.text().includes(text));
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("EndScreen", () => {
  it("renders a simple logged-out dialog with last-sentence feedback and only Try again", async () => {
    const wrapper = await mountEndScreen({}, { attachTo: document.body });
    await nextTick();

    const dialog = wrapper.get('[role="dialog"]');
    expect(dialog.attributes("aria-modal")).toBe("true");
    expect(dialog.attributes("tabindex")).toBe("-1");
    const labelledBy = dialog.attributes("aria-labelledby");
    expect(labelledBy).toBeTruthy();
    expect(wrapper.find(`#${labelledBy}`).exists()).toBe(true);
    expect(document.activeElement).toBe(dialog.element);

    expect(dialog.text()).toContain("Gefeliciteerd");
    expect(dialog.text()).toContain("You got 9 out of 10 right.");
    expect(dialog.text()).not.toContain("Play Fiets of Sofa");
    expect(dialog.text()).not.toContain("🚲🚲");
    expect(dialog.text().toLowerCase()).not.toContain("streak");
    expect(dialog.find('[data-testid="result-trail"]').exists()).toBe(false);
    expect(dialog.text()).not.toContain("Copy result");
    expect(dialog.find('[role="status"]').exists()).toBe(false);

    const lastSentence = wrapper.get('[data-testid="previous-sentence"]');
    expect(lastSentence.text()).toContain("Last sentence");
    expect(lastSentence.text()).toContain(baseProps.lastSentence.translation);
    expect(lastSentence.text()).toContain(baseProps.lastSentence.explanation);
    expect(lastSentence.find("[aria-live]").exists()).toBe(false);

    expect(dialog.text()).toContain("Log in");
    expect(dialog.text()).toContain("to save your score!");
    expect(dialog.findAll("button").map((b) => b.text().trim())).toEqual([
      "Try again",
    ]);

    await button(wrapper, "Try again").trigger("click");
    expect(wrapper.emitted("tryAgain")).toEqual([[]]);
    wrapper.unmount();
  });

  it("shows Save only when the score beats the previous best, is positive and not saved", async () => {
    const loggedInReady = {
      isLoggedIn: true,
      bestStatus: "ready",
      pastScore: 7,
      hasPastScore: true,
    };

    let wrapper = await mountEndScreen(loggedInReady);
    expect(wrapper.text()).toContain("Your best score is 7 out of 10.");
    const save = button(wrapper, "Save");
    expect(save).toBeTruthy();
    await save.trigger("click");
    expect(wrapper.emitted("save")).toEqual([[]]);
    wrapper.unmount();

    wrapper = await mountEndScreen({ ...loggedInReady, saving: true });
    const saving = wrapper
      .findAll("button")
      .find((b) => b.text().includes("Saving"));
    expect(saving).toBeTruthy();
    expect(saving.attributes("disabled")).toBeDefined();
    await saving.trigger("click");
    expect(wrapper.emitted("save")).toBeUndefined();
    wrapper.unmount();

    wrapper = await mountEndScreen({ ...loggedInReady, pastScore: 9 });
    expect(wrapper.text()).toContain("Your best score is 9 out of 10.");
    expect(button(wrapper, "Save")).toBeUndefined();
    wrapper.unmount();

    wrapper = await mountEndScreen({ ...loggedInReady, saved: true });
    expect(wrapper.text()).toContain("Saved!");
    expect(button(wrapper, "Save")).toBeUndefined();
    wrapper.unmount();

    wrapper = await mountEndScreen({
      ...loggedInReady,
      hasPastScore: false,
      pastScore: 0,
      score: 0,
    });
    expect(wrapper.text()).toContain("No saved score yet.");
    expect(button(wrapper, "Save")).toBeUndefined();
  });

  it("distinguishes loading, error and ready best-score states and emits retryBest", async () => {
    const wrapper = await mountEndScreen({
      isLoggedIn: true,
      bestStatus: "loading",
    });
    expect(wrapper.text()).toContain("Checking your best score…");
    expect(button(wrapper, "Save")).toBeUndefined();

    await wrapper.setProps({
      bestStatus: "error",
      score: 10,
      pastScore: 7,
      hasPastScore: true,
    });
    expect(wrapper.text()).toContain("Couldn't check your best score.");
    expect(button(wrapper, "Save")).toBeUndefined();
    const retry = button(wrapper, "Retry");
    expect(retry).toBeTruthy();
    await retry.trigger("click");
    expect(wrapper.emitted("retryBest")).toEqual([[]]);

    await wrapper.setProps({
      bestStatus: "ready",
      hasPastScore: false,
      pastScore: 0,
    });
    expect(wrapper.text()).toContain("No saved score yet.");
    expect(button(wrapper, "Save")).toBeTruthy();
  });
});
