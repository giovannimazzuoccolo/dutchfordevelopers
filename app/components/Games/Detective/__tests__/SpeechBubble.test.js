import { mount } from "@vue/test-utils";
import SpeechBubble from "../SpeechBubble.vue";

describe("SpeechBubble", () => {
  test("renders avatar, Dutch text, and the smaller English translation", () => {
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

  test("shows typing dots before the text when typingMs is set", () => {
    const wrapper = mount(SpeechBubble, {
      props: { emoji: "👸", text: "Ik zag iemand rennen.", typingMs: 60000 },
    });
    expect(wrapper.findAll('[class*="animate-bounce"]')).toHaveLength(3);
  });

  test("omits the translation paragraph when no translation is given", () => {
    const wrapper = mount(SpeechBubble, {
      props: { emoji: "🕵️", text: "Heb U iets gezien?" },
    });
    expect(wrapper.findAll("p")).toHaveLength(1);
  });
});
