import { mount } from "@vue/test-utils";
import { afterEach, vi } from "vitest";
import AnswerFeedback from "../AnswerFeedback.vue";

describe("AnswerFeedback auto-continue", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test("has no Continue button and emits continue automatically after the reply types in", async () => {
    vi.useFakeTimers();
    const wrapper = mount(AnswerFeedback, {
      props: {
        firstAnswer: 1,
        explanation: {
          nl: "U is de beleefde vorm tegen de koningin.",
          en: "U is the formal form when addressing the queen.",
        },
        answers: {
          nl: "👸 Ik zag iemand naar de bibliotheek rennen.",
          en: "I saw someone running to the library",
        },
        disableTranslation: true,
      },
    });

    expect(wrapper.text()).not.toContain("Continue");
    expect(wrapper.text()).not.toContain("Correct!");
    expect(wrapper.text()).not.toContain("Not correct!");
    expect(wrapper.emitted("continue")).toBeUndefined();

    await vi.advanceTimersByTimeAsync(750);
    expect(wrapper.emitted("continue")).toBeUndefined();

    await vi.advanceTimersByTimeAsync(1200);
    expect(wrapper.emitted("continue")).toEqual([[true]]);
  });
});
