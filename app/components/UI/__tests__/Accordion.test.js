import { mount } from "@vue/test-utils";
import Accordion from "../Accordion.vue";

function mountAccordion(props = {}) {
  return mount(Accordion, {
    props: { title: "Instructions", text: "Do the thing.", ...props },
  });
}

describe("UI Accordion", () => {
  test("renders a native details/summary with title, text and marker hidden", () => {
    const wrapper = mountAccordion();
    expect(wrapper.element.tagName).toBe("DETAILS");
    expect(wrapper.text()).toContain("Instructions");
    expect(wrapper.text()).toContain("Do the thing.");

    const summary = wrapper.find("summary");
    expect(summary.exists()).toBe(true);
    expect(summary.classes()).toContain("list-none");
    expect(summary.classes()).toContain("[&::-webkit-details-marker]:hidden");
    expect(summary.classes()).toContain("min-h-11");
    expect(summary.classes()).toContain("focus-visible:outline-main-orange");
    expect(wrapper.find("details").classes()).toContain("group");
  });

  test("renders the rotating chevron icon", () => {
    const wrapper = mountAccordion();
    const icon = wrapper.find(".iconify");
    expect(icon.exists()).toBe(true);
    expect(icon.classes()).toContain("i-fa6-solid:chevron-down");
    expect(icon.classes()).toContain("group-open:rotate-180");
    expect(icon.classes()).toContain("motion-reduce:transition-none");
  });

  test("is full width without a width cap", () => {
    const wrapper = mountAccordion({ compact: true });
    expect(wrapper.classes()).toContain("w-full");
    expect(wrapper.classes()).not.toContain("max-w-xl");
  });

  test("thin renders a slimmer bar and body, default keeps regular height", () => {
    const normal = mountAccordion();
    expect(normal.find("summary").classes()).toContain("min-h-11");
    expect(normal.find("p").classes()).toContain("pb-3");

    const thin = mountAccordion({ thin: true });
    expect(thin.find("summary").classes()).toContain("min-h-9");
    expect(thin.find("summary").classes()).toContain("py-1.5");
    expect(thin.find("p").classes()).toContain("pb-2");
    expect(thin.classes()).toContain("w-full");
    expect(thin.classes()).not.toContain("max-w-xl");
  });

  test("uses one compact surface with small text and dark mode colors", () => {
    const wrapper = mountAccordion();
    expect(wrapper.classes()).toContain("rounded-xl");
    expect(wrapper.classes()).not.toContain("min-w-full");
    expect(wrapper.find("summary").classes()).toContain("text-sm");
    const body = wrapper.find("p");
    expect(body.classes()).toContain("text-sm");
    expect(body.classes()).toContain("pb-3");
    expect(body.classes()).toContain("dark:text-gray-300");
  });
});
