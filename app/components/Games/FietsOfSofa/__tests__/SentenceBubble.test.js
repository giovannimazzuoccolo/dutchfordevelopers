import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import SentenceBubble from "../SentenceBubble.vue";
import { TYPING_MS } from "~/utils/fietsOfSofa";

const text = "Hoi Daan, prima fietsweer vandaag, hè?";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("SentenceBubble", () => {
  it("shows typing dots before revealing the message and emits ready", async () => {
    vi.useFakeTimers();
    const wrapper = mount(SentenceBubble, {
      props: { text, typingMs: TYPING_MS },
    });

    expect(wrapper.get('[data-testid="sentence-card"]').text()).toContain(
      text,
    );
    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(3);
    expect(wrapper.emitted("ready")).toBeUndefined();

    await vi.advanceTimersByTimeAsync(TYPING_MS - 1);
    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(3);
    expect(wrapper.emitted("ready")).toBeUndefined();

    await vi.advanceTimersByTimeAsync(1);
    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(0);
    expect(wrapper.emitted("ready")).toEqual([[]]);
    const textEl = wrapper.get('[data-testid="sentence-text"]');
    expect(textEl.text()).toBe(text);
    expect(textEl.classes()).toContain("sentence-text-in");
    expect(textEl.attributes("aria-hidden")).toBeUndefined();
  });

  it("skips typing and reveals the text immediately for reduced motion", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true })),
    );
    const wrapper = mount(SentenceBubble, {
      props: { text, typingMs: TYPING_MS },
    });
    await nextTick();

    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(0);
    expect(wrapper.emitted("ready")).toEqual([[]]);
    const textEl = wrapper.get('[data-testid="sentence-text"]');
    expect(textEl.text()).toBe(text);
    expect(textEl.classes()).not.toContain("sentence-text-in");
  });

  it("reveals immediately when typingMs is zero", async () => {
    const wrapper = mount(SentenceBubble, {
      props: { text, typingMs: 0 },
    });

    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(0);
    expect(wrapper.emitted("ready")).toEqual([[]]);
    expect(wrapper.get('[data-testid="sentence-text"]').text()).toBe(text);
  });
});
