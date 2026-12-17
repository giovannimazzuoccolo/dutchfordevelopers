import { describe, it, expect, vi, beforeEach } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { defineComponent } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import DetectivePage from "~/pages/games/detective.vue";
import { useUsers } from "~/store/users";
import { route1 } from "~/data/detective";

const QuestionBlockStub = defineComponent({
  props: ["round", "answered", "solution"],
  emits: ["onSelection"],
  template: `<button class="question" :disabled="answered" @click="$emit('onSelection', solution)">q{{ round }}</button>`,
});

const AnswerFeedbackStub = defineComponent({
  emits: ["continue"],
  template: `<button class="continue" @click="$emit('continue', true)">continue</button>`,
});

const UIButtonStub = defineComponent({
  emits: ["click"],
  template: `<button @click="$emit('click', $event)"><slot /></button>`,
});

const stubs = {
  SharedContainer: { template: "<div><slot /></div>" },
  UITitle: { template: "<h1><slot /></h1>" },
  UIAccordion: { template: "<div />" },
  NuxtLink: { template: "<a><slot /></a>" },
  UIButton: UIButtonStub,
  QuestionBlock: QuestionBlockStub,
  AnswerFeedback: AnswerFeedbackStub,
};

async function finishGame() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const users = useUsers();
  users.userInfo = null;

  vi.stubGlobal(
    "$fetch",
    vi.fn(async (url) => {
      if (url === "/api/auth/session") return {};
      if (String(url).startsWith("/api/scores?")) return { success: true, data: [] };
      throw new Error(`unexpected $fetch: ${url}`);
    })
  );

  const wrapper = await mountSuspended(DetectivePage, {
    global: { plugins: [pinia], stubs },
  });
  await flushPromises();

  for (let i = 0; i < route1.length; i++) {
    const questions = wrapper.findAll(".question");
    await questions[questions.length - 1].trigger("click");
    await flushPromises();
    const feedbacks = wrapper.findAll(".continue");
    await feedbacks[feedbacks.length - 1].trigger("click");
    await flushPromises();
  }

  return wrapper;
}

describe("Detective success overlay", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("is pinned to the viewport so it stays visible above the long transcript", async () => {
    const wrapper = await finishGame();
    const dialog = wrapper.find('[role="dialog"]');
    expect(dialog.exists()).toBe(true);
    const classes = dialog.classes();
    expect(classes).toContain("fixed");
    expect(classes).toContain("inset-0");
    expect(classes).toContain("items-center");
    expect(classes).toContain("justify-center");
    expect(classes).not.toContain("absolute");
    expect(dialog.text()).toContain("Gefeliciteerd");
    expect(dialog.text()).toContain("Log in");
    expect(dialog.text()).toContain("to save your score!");
    expect(dialog.text()).not.toContain("best score");
  });

  it("can be dismissed to view the conversation and reopened", async () => {
    const wrapper = await finishGame();
    const viewConversation = wrapper
      .findAll("button")
      .find((b) => b.text().includes("View conversation"));
    expect(viewConversation.classes()).toContain("underline");
    expect(viewConversation.classes()).not.toContain("bg-main-orange");
    await viewConversation.trigger("click");
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);

    const showResults = wrapper
      .findAll("button")
      .find((b) => b.text().includes("Show result"));
    expect(showResults).toBeTruthy();
    await showResults.trigger("click");
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true);
  });
});
