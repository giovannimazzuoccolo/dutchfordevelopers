import { mount, shallowMount } from "@vue/test-utils";
import Badge from "../Badge.vue";

describe("UI Badge", () => {
  test("renders the CEFR level as its text", () => {
    const wrapper = shallowMount(Badge, { props: { level: "A1" } });
    expect(wrapper.text()).toBe("A1");
  });

  test("A1 uses the green subtle variant and A2 uses the blue subtle variant", () => {
    const a1 = shallowMount(Badge, { props: { level: "A1" } });
    expect(a1.classes()).toContain("bg-emerald-500/10");
    expect(a1.classes()).toContain("ring-emerald-500/25");

    const a2 = shallowMount(Badge, { props: { level: "A2" } });
    expect(a2.classes()).toContain("bg-sky-500/10");
    expect(a2.classes()).toContain("ring-sky-500/25");
  });

  test("defaults to the neutral subtle style", () => {
    const wrapper = shallowMount(Badge, { props: { text: "Native reviewed" } });
    expect(wrapper.classes()).toContain("bg-neutral-100");
    expect(wrapper.classes()).toContain("ring-neutral-500/20");
    expect(wrapper.classes()).toContain("rounded-md");
    expect(wrapper.classes()).toContain("font-medium");
  });

  test("renders custom text with an explicit variant", () => {
    const wrapper = shallowMount(Badge, {
      props: { text: "Native reviewed", variant: "neutral" },
    });
    expect(wrapper.text()).toBe("Native reviewed");
    expect(wrapper.classes()).toContain("bg-neutral-100");
  });

  test("renders slot content when provided", () => {
    const wrapper = mount(Badge, {
      props: { level: "A2" },
      slots: { default: "custom level" },
    });
    expect(wrapper.text()).toBe("custom level");
  });
});
