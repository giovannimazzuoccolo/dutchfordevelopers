import { mount } from "@vue/test-utils";
import { afterEach, vi } from "vitest";
import QuestionBlock from "../QuestionBlock.vue";

const baseProps = {
  act: { number: 1, title: "Aan het hof", titleEn: "At Court" },
  phrases: {
    nl: "🕵️ Je vraagt de koningin of ze iets gezien heeft",
    en: "You are asking the queen if she saw something",
  },
  questions: [
    { nl: "🕵️ Heb U iets gezien?", en: "Have you seen something?" },
    { nl: "🕵️ Heb je iets gezien?", en: "Have you seen something?" },
  ],
  round: 0,
  disableTranslation: true,
};

describe("QuestionBlock answer bubbles", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test("clicking an option bubble emits its Dutch sentence immediately", async () => {
    vi.useFakeTimers();
    const wrapper = mount(QuestionBlock, {
      props: { ...baseProps, answered: false, selectedAnswer: "", solution: baseProps.questions[0].nl },
    });
    await vi.advanceTimersByTimeAsync(800);
    const buttons = wrapper.findAll("button");
    expect(buttons).toHaveLength(2);
    await buttons[1].trigger("click");
    expect(wrapper.emitted("onSelection")).toEqual([[baseProps.questions[1].nl]]);
  });

  test("after answering, bubbles are disabled with the correct one last and highlighted", async () => {
    const wrapper = mount(QuestionBlock, {
      props: {
        ...baseProps,
        answered: true,
        selectedAnswer: baseProps.questions[1].nl,
        solution: baseProps.questions[0].nl,
      },
    });
    const buttons = wrapper.findAll("button");
    expect(buttons).toHaveLength(2);
    // correct answer (questions[0]) rendered at the bottom
    expect(buttons[1].text()).toContain("Heb U iets gezien?");
    expect(buttons[0].attributes("disabled")).toBeDefined();
    expect(buttons[1].attributes("disabled")).toBeDefined();
    expect(buttons[0].classes()).toContain("bg-red-500/10");
    expect(buttons[1].classes()).toContain("bg-emerald-500/10");
  });
});
