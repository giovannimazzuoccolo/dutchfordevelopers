import { flushPromises } from "@vue/test-utils";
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
const guesses = [
  "fiets",
  "fiets",
  "sofa",
  "fiets",
  "sofa",
  "fiets",
  "fiets",
  "sofa",
  "fiets",
  "fiets",
];
const trail = "🚲🚲🛋️🚲🛋️🚲🚲🛋️🚲🚲";
const shareText = `Fiets of Sofa\n${trail}\n9/10 correct`;
const baseProps = {
  score: 9,
  total: 10,
  guesses,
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
  description: "Play Fiets of Sofa: help Daan decide.",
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
  it("renders a logged-out dialog with last-sentence feedback, no Save, and emits tryAgain", async () => {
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
    expect(dialog.text()).toContain(trail);
    expect(dialog.text().toLowerCase()).not.toContain("streak");

    const lastSentence = wrapper.get('[data-testid="previous-sentence"]');
    expect(lastSentence.text()).toContain("Last sentence");
    expect(lastSentence.text()).toContain(baseProps.lastSentence.translation);
    expect(lastSentence.text()).toContain(baseProps.lastSentence.explanation);
    expect(lastSentence.find("[aria-live]").exists()).toBe(false);

    expect(button(wrapper, "Save")).toBeUndefined();
    expect(dialog.text()).toContain("Log in");
    expect(dialog.text()).toContain("to save your score!");

    await button(wrapper, "Try again").trigger("click");
    expect(wrapper.emitted("tryAgain")).toEqual([[]]);
    wrapper.unmount();
  });

  it("copies the exact share text and resets the copied status after two seconds", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const wrapper = await mountEndScreen();
    vi.useFakeTimers();

    await button(wrapper, "Copy result").trigger("click");
    await vi.advanceTimersByTimeAsync(0);

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(shareText);
    expect(wrapper.text()).toContain("Copied!");
    expect(wrapper.text()).toContain("Result copied");

    await vi.advanceTimersByTimeAsync(2000);
    expect(wrapper.text()).not.toContain("Result copied");
    expect(button(wrapper, "Copy result")).toBeTruthy();
  });

  it("does not claim success when copying fails or the clipboard is unavailable", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    let wrapper = await mountEndScreen();

    await button(wrapper, "Copy result").trigger("click");
    await flushPromises();

    expect(wrapper.text()).not.toContain("Copied!");
    expect(wrapper.text()).toContain("Couldn't copy result. Select the result above instead.");
    expect(wrapper.text()).toContain(trail);
    wrapper.unmount();

    vi.stubGlobal("navigator", {});
    wrapper = await mountEndScreen();
    await button(wrapper, "Copy result").trigger("click");
    await flushPromises();

    expect(wrapper.text()).not.toContain("Copied!");
    expect(wrapper.text()).toContain("Couldn't copy result. Select the result above instead.");
    expect(wrapper.text()).toContain(trail);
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
    const saving = wrapper.findAll("button").find((b) => b.text().includes("Saving"));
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
