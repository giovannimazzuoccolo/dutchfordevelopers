import { describe, it, expect, vi, beforeEach } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import GamesSuccess from "../GamesSuccess.vue";
import { useUsers } from "~/store/users";
import { useScores } from "~/store/scores";

const stubs = {
  NuxtLink: { template: "<a><slot /></a>" },
  UIButton: { template: "<button><slot /></button>" },
};

async function mountSuccess({ loggedIn }) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const users = useUsers();
  users.userInfo = loggedIn ? { user: { id: "u1" } } : null;

  // Stub the store action directly: Nuxt test-utils v4 owns the global
  // $fetch during mountSuspended, so stubbing $fetch is unreliable here.
  vi.spyOn(useScores(), "getScoreByGameAndCurrentUser").mockResolvedValue(
    loggedIn ? [{ score: "7" }] : []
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
