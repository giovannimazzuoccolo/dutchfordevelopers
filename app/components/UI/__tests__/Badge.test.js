import { mount, shallowMount } from "@vue/test-utils";
import Badge from "../Badge.vue";

describe("UI Badge", () => {
  test("renders the CEFR level as its text", () => {
    const wrapper = shallowMount(Badge, { props: { level: "A1" } });
    expect(wrapper.text()).toBe("A1");
  });

  test("A1 uses the green variant and A2 uses the blue variant", () => {
    const a1 = shallowMount(Badge, { props: { level: "A1" } });
    expect(a1.classes()).toContain("bg-emerald-100");

    const a2 = shallowMount(Badge, { props: { level: "A2" } });
    expect(a2.classes()).toContain("bg-main-blue/10");
  });

  test("renders custom text with an explicit variant", () => {
    const wrapper = shallowMount(Badge, {
      props: { text: "Native reviewed", variant: "gray" },
    });
    expect(wrapper.text()).toBe("Native reviewed");
    expect(wrapper.classes()).toContain("bg-gray-100");
  });

  test("renders slot content when provided", () => {
    const wrapper = mount(Badge, {
      props: { level: "A2" },
      slots: { default: "custom level" },
    });
    expect(wrapper.text()).toBe("custom level");
  });
});
