import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import SpeechBubble from "../SpeechBubble.vue";

const TYPING = 750;
const sentence = "Hoi Daan, prima fietsweer vandaag, hè?";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("SpeechBubble", () => {
  it("renders avatar, Dutch text, and the smaller English translation", () => {
    const wrapper = mount(SpeechBubble, {
      props: {
        emoji: "👸",
        text: "Ik zag iemand rennen.",
        translation: "I saw someone running.",
      },
    });
    expect(wrapper.text()).toContain("👸");
    expect(wrapper.text()).toContain("Ik zag iemand rennen.");
    const translation = wrapper.findAll("p")[1];
    expect(translation.text()).toBe("I saw someone running.");
    expect(translation.classes()).toContain("text-xs");
  });

  it("omits the avatar when no emoji is provided and supports chat-game styling", () => {
    const wrapper = mount(SpeechBubble, {
      props: {
        text: sentence,
        tone: "speaker",
        fitContent: true,
        size: "large",
      },
    });

    expect(wrapper.find(".rounded-full").exists()).toBe(false);
    const textEl = wrapper.get('[data-testid="speech-bubble-text"]');
    expect(textEl.text()).toBe(sentence);
    expect(textEl.classes()).toContain("text-lg");
    expect(textEl.classes()).not.toContain("invisible");
    expect(wrapper.html()).toContain("max-w-[85%]");
    expect(wrapper.html()).toContain("bg-main-orange/10");
  });

  it("omits the translation paragraph when no translation is given", () => {
    const wrapper = mount(SpeechBubble, {
      props: { emoji: "🕵️", text: "Heb U iets gezien?" },
    });
    expect(wrapper.findAll("p")).toHaveLength(1);
  });

  it("shows typing dots before revealing the message and emits ready", async () => {
    vi.useFakeTimers();
    const wrapper = mount(SpeechBubble, {
      props: { text: sentence, typingMs: TYPING, tone: "speaker", fitContent: true },
    });

    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(3);
    const textEl = wrapper.get('[data-testid="speech-bubble-text"]');
    expect(textEl.classes()).toContain("invisible");
    expect(textEl.attributes("aria-hidden")).toBe("true");
    expect(wrapper.emitted("ready")).toBeUndefined();

    await vi.advanceTimersByTimeAsync(TYPING - 1);
    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(3);
    expect(wrapper.emitted("ready")).toBeUndefined();

    await vi.advanceTimersByTimeAsync(1);
    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(0);
    expect(wrapper.emitted("ready")).toEqual([[]]);
    expect(textEl.classes()).not.toContain("invisible");
    expect(textEl.classes()).toContain("speech-text-in");
    expect(textEl.attributes("aria-hidden")).toBeUndefined();
  });

  it("shows typing dots for the Detective when typingMs is set", () => {
    const wrapper = mount(SpeechBubble, {
      props: { emoji: "👸", text: "Ik zag iemand rennen.", typingMs: 60000 },
    });
    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(3);
    wrapper.unmount();
  });

  it("skips typing and reveal animation for reduced motion", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true })),
    );
    const wrapper = mount(SpeechBubble, {
      props: { text: sentence, typingMs: TYPING },
    });
    await nextTick();

    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(0);
    expect(wrapper.emitted("ready")).toEqual([[]]);
    const textEl = wrapper.get('[data-testid="speech-bubble-text"]');
    expect(textEl.classes()).not.toContain("invisible");
    expect(textEl.classes()).not.toContain("speech-text-in");
  });

  it("renders actions and keeps them inert until the message is revealed", async () => {
    vi.useFakeTimers();
    const wrapper = mount(SpeechBubble, {
      props: { text: sentence, typingMs: TYPING },
      slots: { actions: '<button class="bubble-action">Play</button>' },
    });

    const wrapperEl = wrapper.get(".bubble-action").element.parentElement;
    expect(wrapperEl.classList.contains("invisible")).toBe(true);
    expect(wrapperEl.hasAttribute("inert")).toBe(true);
    expect(wrapperEl.getAttribute("aria-hidden")).toBe("true");

    await vi.advanceTimersByTimeAsync(TYPING);
    expect(wrapperEl.classList.contains("invisible")).toBe(false);
    expect(wrapperEl.hasAttribute("inert")).toBe(false);
    expect(wrapperEl.getAttribute("aria-hidden")).toBeNull();
    expect(wrapper.get(".bubble-action").text()).toBe("Play");
  });

  it("reveals immediately when typingMs is zero", () => {
    const wrapper = mount(SpeechBubble, {
      props: { text: sentence, typingMs: 0 },
    });

    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(0);
    expect(wrapper.emitted("ready")).toEqual([[]]);
    expect(
      wrapper.get('[data-testid="speech-bubble-text"]').text(),
    ).toBe(sentence);
  });
});
