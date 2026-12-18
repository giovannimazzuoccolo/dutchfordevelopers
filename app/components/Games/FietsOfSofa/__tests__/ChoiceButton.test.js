import { mount } from "@vue/test-utils";
import ChoiceButton from "../ChoiceButton.vue";

describe("ChoiceButton", () => {
  it("renders the fiets emoji, label and accessible name, and emits its answer", async () => {
    const wrapper = mount(ChoiceButton, { props: { answer: "fiets" } });
    const button = wrapper.get("button");
    expect(button.text()).toContain("🚲");
    expect(button.text()).toContain("Fiets");
    expect(button.attributes("aria-label")).toBe("Fiets — cycling weather");
    expect(button.attributes("type")).toBe("button");
    await button.trigger("click");
    expect(wrapper.emitted("select")).toEqual([["fiets"]]);
  });

  it("renders the sofa variant", async () => {
    const wrapper = mount(ChoiceButton, { props: { answer: "sofa" } });
    const button = wrapper.get("button");
    expect(button.text()).toContain("🛋️");
    expect(button.attributes("aria-label")).toBe("Sofa — stay inside");
    await button.trigger("click");
    expect(wrapper.emitted("select")).toEqual([["sofa"]]);
  });
});
