import { mount } from "@vue/test-utils";
import PreviousSentence from "../PreviousSentence.vue";

const sentence = {
  dutchSentence: "Hoi Daan, prima fietsweer vandaag, hè?",
  translation: "Hi Daan, perfect cycling weather today, isn't it?",
  answer: "fiets",
  explanation: "Dry and calm — ideal cycling weather.",
};
const sofaSentence = {
  dutchSentence: "Hè Daan, wat een hondenweer vandaag.",
  translation: "Hey Daan, what miserable weather today.",
  answer: "sofa",
  explanation: "Heavy rain and strong wind make cycling unpleasant.",
};

describe("PreviousSentence", () => {
  it("shows the placeholder before the first guess", () => {
    const wrapper = mount(PreviousSentence);
    expect(wrapper.text()).toContain("Previous sentence");
    expect(wrapper.text()).toContain(
      "Your translation and explanation will appear here after your first guess.",
    );
    expect(wrapper.find('[aria-live="polite"]').exists()).toBe(false);
  });

  it("shows a correct verdict, translation and explanation in a polite live region", () => {
    const wrapper = mount(PreviousSentence, {
      props: { sentence, guess: "fiets", correct: true },
    });
    const live = wrapper.get('[aria-live="polite"]');
    expect(live.text()).toContain("✓");
    expect(live.text()).toContain("Correct");
    expect(live.text()).toContain("You picked 🚲 Fiets");
    expect(live.text()).not.toContain("the answer was");
    expect(live.text()).toContain(sentence.translation);
    expect(live.text()).toContain(sentence.explanation);
  });

  it("shows an incorrect verdict with text and icon, not colour alone", () => {
    const wrapper = mount(PreviousSentence, {
      props: { sentence: sofaSentence, guess: "fiets", correct: false },
    });
    const live = wrapper.get('[aria-live="polite"]');
    expect(live.text()).toContain("✗");
    expect(live.text()).toContain("Not quite");
    expect(live.text()).toContain("You picked 🚲 Fiets");
    expect(live.text()).toContain("the answer was 🛋️ Sofa");
    expect(live.text()).toContain(sofaSentence.translation);
    expect(live.text()).toContain(sofaSentence.explanation);
  });

  it("supports a custom label and a static (non-live) reuse", () => {
    const wrapper = mount(PreviousSentence, {
      props: { sentence, guess: "fiets", correct: true, label: "Last sentence", live: false },
    });
    expect(wrapper.text()).toContain("Last sentence");
    expect(wrapper.find('[aria-live]').exists()).toBe(false);
  });
});
