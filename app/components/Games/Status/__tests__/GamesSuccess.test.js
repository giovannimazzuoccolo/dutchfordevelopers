import { describe, it, expect, vi, beforeEach } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import GamesSuccess from "../GamesSuccess.vue";
import { useUsers } from "~/store/users";

const stubs = {
  NuxtLink: { template: "<a><slot /></a>" },
  UIButton: { template: "<button><slot /></button>" },
};

async function mountSuccess({ loggedIn }) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const users = useUsers();
  users.userInfo = loggedIn ? { user: { id: "u1" } } : null;

  vi.stubGlobal(
    "$fetch",
    vi.fn(async (url) => {
      if (url === "/api/auth/session") {
        return loggedIn ? { user: { id: "u1" } } : {};
      }
      if (String(url).startsWith("/api/scores?")) {
        return { success: true, data: loggedIn ? [{ score: "7" }] : [] };
      }
      throw new Error(`unexpected $fetch: ${url}`);
    })
  );

  const wrapper = await mountSuspended(GamesSuccess, {
    props: {
      newScore: 9,
      scoreType: "words",
      game: "deofhet",
      description: "Play De or (b)het, guess the article!",
    },
    global: { plugins: [pinia], stubs },
  });
  await flushPromises();
  await nextTick();
  return wrapper;
}

describe("GamesSuccess", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("logged-in: shows the real new score and past best score", async () => {
    const wrapper = await mountSuccess({ loggedIn: true });
    expect(wrapper.text()).toContain(
      "You guessed 9 words! Your best score is 7 words"
    );
    expect(wrapper.text()).toContain("Save");
  });

  it("logged-out: shows description and login CTA, not a score sentence", async () => {
    const wrapper = await mountSuccess({ loggedIn: false });
    expect(wrapper.text()).toContain("Play De or (b)het, guess the article!");
    expect(wrapper.text()).toContain("Log in");
    expect(wrapper.text()).toContain("to save your score!");
    expect(wrapper.text()).not.toContain("best score");
    expect(wrapper.text()).not.toContain("You guessed");
  });
});
