# Fiets of Sofa Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Post-implementation note:** Owner feedback after execution changed the UI and copy (no streak, no Previous sentence placeholder, WhatsApp-style sentence bubble, no em dashes) and code review added save guards, focus return and live-region handling. See `docs/superpowers/specs/2026-12-18-fiets-of-sofa-design.md` for the current behavior. This plan is kept as the execution record.

**Goal:** Add the `/games/fiets-of-sofa` mini-game: Daan's Dutch weather small talk, two big 🚲/🛋️ choices, a "Previous sentence" feedback panel, a copyable 10-sentence round result, and persisted best score for logged-in players.

**Architecture:** A thin Nuxt page owns round state and best-score orchestration. Typed sentence data and pure round/streak/share-text helpers live in `app/data` and `app/utils`. Three focused components (`ChoiceButton`, `PreviousSentence`, `EndScreen`) handle presentation. Existing games and shared score APIs are not changed.

**Tech Stack:** Nuxt 4, Vue 3 `<script setup lang="ts">`, TypeScript, Tailwind CSS v4, Pinia, Vitest + `@nuxt/test-utils`, Prisma seed scripts.

**Spec:** `docs/superpowers/specs/2026-12-18-fiets-of-sofa-design.md`

## Global Constraints

- Dataset entry shape is exactly `{ dutchSentence, translation, answer: "fiets" | "sofa", explanation }`.
- Dataset has exactly 20 entries: 10 Fiets and 10 Sofa; every sentence addresses **Daan** (never Tom); explanations are English; no audio/TTS; no weather API; no English translation before a guess.
- A round is 10 unique sentences drawn from a shuffled copy of all 20 (random Fiets/Sofa mix, not forced 5/5).
- After a guess the next sentence appears immediately (no Next button) and the just-answered sentence's verdict, translation and explanation appear in the "Previous sentence" panel inside an `aria-live="polite"` region.
- The 10th sentence's feedback is shown in the end overlay as "Last sentence".
- Hover glow + small emoji animation on hover-capable pointers; equivalent `:focus-visible` feedback; pressed state on touch; `prefers-reduced-motion: reduce` disables transforms/keyframes but keeps glow/focus indicators.
- Correct/incorrect is never colour-only (`✓`/`✗` plus words).
- New game page uses a dedicated end screen; do not edit `GamesSuccess.vue`, existing game pages, `useScores.ts`, or `/api/scores`.
- Persisted score is correct answers out of 10 via `useScores().saveScore("games/fiets-of-sofa", score, existingId?)`; update an existing row when present; never offer Save while the logged-in best-score lookup is loading or failed.
- All files and tests use the existing repo conventions and aliases (`~/...`).
- Wording/translations are AI-drafted for owner review in the PR; production seeding and live verification stay with the owner.

## Review Focus

- Rapid double activation (double-click/double-tap) must not answer the next sentence, pin with the page input-lock test in Task 4.
- A failed best-score lookup must not offer Save (and must not be mistaken for "no previous score"), and Retry must recover, pin with the page lookup failure/Retry test and EndScreen state tests in Tasks 3-4.
- The 10th sentence's feedback must be visible in the end overlay, and Try again must clear all stale round/feedback/lookup state, pin with the page full-round + Try again tests in Task 4.
- Clipboard rejection/unavailability must not show "Copied!" and the result must remain visible, pin with the EndScreen copy failure test in Task 3.
- The end overlay must expose dialog semantics and move focus into the dialog, and choice buttons must have meaningful accessible names, pin with component tests in Tasks 2-3.

---

### Task 1: Typed dataset and pure game helpers

**Files:**
- Create: `app/data/fietsOfSofa.ts`
- Create: `app/utils/fietsOfSofa.ts`
- Test: `app/data/__tests__/fietsOfSofa.test.ts`
- Test: `app/utils/__tests__/fietsOfSofa.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `type FietsOfSofaAnswer = "fiets" | "sofa"`
  - `interface FietsOfSofaSentence { dutchSentence: string; translation: string; answer: FietsOfSofaAnswer; explanation: string }`
  - `fietsOfSofaSentences: FietsOfSofaSentence[]` (20 entries)
  - `ROUND_SIZE = 10`, `INPUT_LOCK_MS = 300`
  - `CHOICE_EMOJI: Record<FietsOfSofaAnswer, string>` → `{ fiets: "🚲", sofa: "🛋️" }`
  - `CHOICE_LABEL: Record<FietsOfSofaAnswer, string>` → `{ fiets: "Fiets", sofa: "Sofa" }`
  - `type BestLookupStatus = "not-needed" | "loading" | "ready" | "error"`
  - `buildRound(sentences: FietsOfSofaSentence[], size = ROUND_SIZE, random: () => number = Math.random): FietsOfSofaSentence[]`
  - `isCorrect(sentence: FietsOfSofaSentence, guess: FietsOfSofaAnswer): boolean`
  - `nextStreak(streak: number, correct: boolean): number`
  - `formatShareText(guesses: FietsOfSofaAnswer[], score: number, bestStreak: number): string`

- [ ] **Step 1: Write the failing data and helper tests**

`app/data/__tests__/fietsOfSofa.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { fietsOfSofaSentences } from "../fietsOfSofa";

describe("Fiets of Sofa dataset", () => {
  it("has 20 balanced sentences addressed to Daan", () => {
    expect(fietsOfSofaSentences).toHaveLength(20);
    expect(fietsOfSofaSentences.filter((s) => s.answer === "fiets")).toHaveLength(10);
    expect(fietsOfSofaSentences.filter((s) => s.answer === "sofa")).toHaveLength(10);
    for (const sentence of fietsOfSofaSentences) {
      expect(sentence.dutchSentence).toContain("Daan");
      expect(sentence.dutchSentence).not.toContain("Tom");
      expect(sentence.answer === "fiets" || sentence.answer === "sofa").toBe(true);
      expect(sentence.translation.trim().length).toBeGreaterThan(0);
      expect(sentence.explanation.trim().length).toBeGreaterThan(0);
    }
  });

  it("keeps Dutch sentences, translations and explanations unique", () => {
    expect(new Set(fietsOfSofaSentences.map((s) => s.dutchSentence)).size).toBe(20);
    expect(new Set(fietsOfSofaSentences.map((s) => s.translation)).size).toBe(20);
    expect(new Set(fietsOfSofaSentences.map((s) => s.explanation)).size).toBe(20);
  });
});
```

`app/utils/__tests__/fietsOfSofa.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { fietsOfSofaSentences } from "~/data/fietsOfSofa";
import {
  CHOICE_EMOJI,
  buildRound,
  formatShareText,
  isCorrect,
  nextStreak,
} from "../fietsOfSofa";

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe("Fiets of Sofa helpers", () => {
  it("builds a 10-sentence unique round without mutating the dataset", () => {
    const before = [...fietsOfSofaSentences];
    const round = buildRound(fietsOfSofaSentences, 10, seeded(7));
    expect(round).toHaveLength(10);
    expect(new Set(round).size).toBe(10);
    for (const sentence of round) expect(fietsOfSofaSentences).toContain(sentence);
    expect(fietsOfSofaSentences).toEqual(before);
  });

  it("is deterministic for a given random source and does not force a 5/5 split", () => {
    const first = buildRound(fietsOfSofaSentences, 10, seeded(42));
    const second = buildRound(fietsOfSofaSentences, 10, seeded(42));
    expect(first.map((s) => s.dutchSentence)).toEqual(second.map((s) => s.dutchSentence));

    const splits = new Set(
      Array.from({ length: 40 }, (_, i) =>
        buildRound(fietsOfSofaSentences, 10, seeded(i + 1)).filter(
          (s) => s.answer === "fiets",
        ).length,
      ),
    );
    expect([...splits].some((count) => count !== 5)).toBe(true);
  });

  it("checks answers and updates streaks", () => {
    const fiets = fietsOfSofaSentences.find((s) => s.answer === "fiets")!;
    expect(isCorrect(fiets, "fiets")).toBe(true);
    expect(isCorrect(fiets, "sofa")).toBe(false);
    expect(nextStreak(0, true)).toBe(1);
    expect(nextStreak(3, true)).toBe(4);
    expect(nextStreak(4, false)).toBe(0);
  });

  it("formats the exact share text", () => {
    expect(CHOICE_EMOJI).toEqual({ fiets: "🚲", sofa: "🛋️" });
    expect(formatShareText(["fiets", "fiets", "sofa"], 2, 2)).toBe(
      "Fiets of Sofa\n🚲🚲🛋️\n2/3 correct · best streak 2",
    );
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run app/data/__tests__/fietsOfSofa.test.ts app/utils/__tests__/fietsOfSofa.test.ts`
Expected: FAIL, modules `../fietsOfSofa` cannot be resolved.

- [ ] **Step 3: Implement the dataset and helpers**

`app/data/fietsOfSofa.ts`: export the types and `fietsOfSofaSentences`. Copy the 12 seed sentences from issue #199 with "Tom" replaced by "Daan" (and English names adjusted). Write 8 new sentences (4 Fiets, 4 Sofa) following the spec's dataset rules (all address Daan; conversational neighbour tone; one-line English explanation tied to dry/wet, wind, temperature, ice or similar; natural English translation without emoji). Keep exactly 10 of each answer.

`app/utils/fietsOfSofa.ts`: export the constants, `BestLookupStatus`, and functions from the Interfaces block. `buildRound` copies the input, runs an in-place Fisher-Yates shuffle on the copy using `random()`, then returns `slice(0, size)`. `formatShareText` returns the exact three-line string shown in the test using `guesses.length` as the denominator.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run app/data/__tests__/fietsOfSofa.test.ts app/utils/__tests__/fietsOfSofa.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/data/fietsOfSofa.ts app/utils/fietsOfSofa.ts app/data/__tests__/fietsOfSofa.test.ts app/utils/__tests__/fietsOfSofa.test.ts
git commit -m "feat(games): add Fiets of Sofa dataset and round logic"
```

---

### Task 2: ChoiceButton and PreviousSentence components

**Files:**
- Create: `app/components/Games/FietsOfSofa/ChoiceButton.vue`
- Create: `app/components/Games/FietsOfSofa/PreviousSentence.vue`
- Test: `app/components/Games/FietsOfSofa/__tests__/ChoiceButton.test.js`
- Test: `app/components/Games/FietsOfSofa/__tests__/PreviousSentence.test.js`

**Interfaces:**
- Consumes: `FietsOfSofaAnswer`, `FietsOfSofaSentence`, `CHOICE_EMOJI`, `CHOICE_LABEL` from Task 1.
- Produces:
  - `ChoiceButton.vue`: prop `answer: FietsOfSofaAnswer`; emits `select: [answer: FietsOfSofaAnswer]`. Root is a `<button type="button">` with `aria-label="Fiets, cycling weather"` for fiets or `"Sofa, stay inside"` for sofa.
  - `PreviousSentence.vue`: props `sentence?: FietsOfSofaSentence | null` (default `null`), `guess?: FietsOfSofaAnswer | null` (default `null`), `correct?: boolean` (default `false`), `label?: string` (default `"Previous sentence"`), `live?: boolean` (default `true`). Root `<section data-testid="previous-sentence">`.

- [ ] **Step 1: Write the failing component tests**

`ChoiceButton.test.js`:

```js
import { mount } from "@vue/test-utils";
import ChoiceButton from "../ChoiceButton.vue";

describe("ChoiceButton", () => {
  it("renders the fiets emoji, label and accessible name, and emits its answer", async () => {
    const wrapper = mount(ChoiceButton, { props: { answer: "fiets" } });
    const button = wrapper.get("button");
    expect(button.text()).toContain("🚲");
    expect(button.text()).toContain("Fiets");
    expect(button.attributes("aria-label")).toBe("Fiets, cycling weather");
    expect(button.attributes("type")).toBe("button");
    await button.trigger("click");
    expect(wrapper.emitted("select")).toEqual([["fiets"]]);
  });

  it("renders the sofa variant", async () => {
    const wrapper = mount(ChoiceButton, { props: { answer: "sofa" } });
    const button = wrapper.get("button");
    expect(button.text()).toContain("🛋️");
    expect(button.attributes("aria-label")).toBe("Sofa, stay inside");
    await button.trigger("click");
    expect(wrapper.emitted("select")).toEqual([["sofa"]]);
  });
});
```

`PreviousSentence.test.js`:

```js
import { mount } from "@vue/test-utils";
import PreviousSentence from "../PreviousSentence.vue";

const sentence = {
  dutchSentence: "Hoi Daan, prima fietsweer vandaag, hè?",
  translation: "Hi Daan, perfect cycling weather today, isn't it?",
  answer: "fiets",
  explanation: "Dry and calm, ideal cycling weather.",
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run app/components/Games/FietsOfSofa/__tests__/ChoiceButton.test.js app/components/Games/FietsOfSofa/__tests__/PreviousSentence.test.js`
Expected: FAIL, components cannot be resolved.

- [ ] **Step 3: Implement both components**

- `ChoiceButton.vue`: derive emoji/label from `CHOICE_EMOJI`/`CHOICE_LABEL`; emit `select` with the `answer` prop; emoji is `aria-hidden="true"`; accessible name map as in Interfaces. Style with Tailwind + scoped CSS: large square-ish touch target (two buttons fit side by side at 360 px), white/slate dark surface, glow (orange ring/shadow + subtle tint) and scale/lift + short emoji wiggle on hover **inside `@media (hover: hover)`**, matching effects on `:focus-visible` with a visible focus ring, pressed scale/glow on `:active`, and a `prefers-reduced-motion: reduce` block that removes transforms/animation while keeping glow/focus styles.
- `PreviousSentence.vue`: compact card (`rounded-xl`, subtle background/border, small text, max-w-3xl via parent), heading with the `label` prop. If `sentence && guess` are present, render inside a wrapper that only gets `aria-live="polite"` when `live` is true: verdict (`✓ Correct` or `✗ Not quite`), a line `You picked {{ emoji }} {{ label }}` plus `; the answer was {{ emoji }} {{ label }}` when incorrect, then translation and explanation. Otherwise render the placeholder sentence from the test. Use `withDefaults` for all optional props. Add `data-testid="previous-sentence"` on the `<section>`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run app/components/Games/FietsOfSofa/__tests__/ChoiceButton.test.js app/components/Games/FietsOfSofa/__tests__/PreviousSentence.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/components/Games/FietsOfSofa/ChoiceButton.vue app/components/Games/FietsOfSofa/PreviousSentence.vue app/components/Games/FietsOfSofa/__tests__/ChoiceButton.test.js app/components/Games/FietsOfSofa/__tests__/PreviousSentence.test.js
git commit -m "feat(games): add Fiets of Sofa choice and feedback components"
```

---

### Task 3: EndScreen component

**Files:**
- Create: `app/components/Games/FietsOfSofa/EndScreen.vue`
- Test: `app/components/Games/FietsOfSofa/__tests__/EndScreen.test.js`

**Interfaces:**
- Consumes: `PreviousSentence.vue` (Task 2), `formatShareText`, `CHOICE_EMOJI`, `BestLookupStatus`, `FietsOfSofaAnswer`, `FietsOfSofaSentence` (Task 1), auto-imported `UIButton`.
- Produces: props `{ score: number; total: number; bestStreak: number; guesses: FietsOfSofaAnswer[]; lastSentence: FietsOfSofaSentence; lastGuess: FietsOfSofaAnswer; lastCorrect: boolean; isLoggedIn: boolean; bestStatus: BestLookupStatus; pastScore: number; hasPastScore: boolean; saved: boolean; description?: string }`; emits `save: []`, `retryBest: []`, `tryAgain: []`.

- [ ] **Step 1: Write the failing EndScreen tests**

`EndScreen.test.js` (use `mountSuspended` with global `UIButton` and `NuxtLink` stubs like `GamesSuccess.test.js`; restore mocks in `afterEach`):

```js
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import EndScreen from "../EndScreen.vue";

const stubs = {
  UIButton: {
    emits: ["click"],
    template: `<button type="button" @click="$emit('click')"><slot /></button>`,
  },
  NuxtLink: { template: "<a><slot /></a>" },
};
const guesses = ["fiets", "fiets", "sofa", "fiets", "sofa", "fiets", "fiets", "sofa", "fiets", "fiets"];
const trail = "🚲🚲🛋️🚲🛋️🚲🚲🛋️🚲🚲";
const shareText = `Fiets of Sofa\n${trail}\n9/10 correct · best streak 5`;
const baseProps = {
  score: 9,
  total: 10,
  bestStreak: 5,
  guesses,
  lastSentence: {
    dutchSentence: "Hoi Daan, prima fietsweer vandaag, hè?",
    translation: "Hi Daan, perfect cycling weather today, isn't it?",
    answer: "fiets",
    explanation: "Dry and calm, ideal cycling weather.",
  },
  lastGuess: "fiets",
  lastCorrect: true,
  isLoggedIn: false,
  bestStatus: "not-needed",
  pastScore: 0,
  hasPastScore: false,
  saved: false,
  description: "Play Fiets of Sofa: help Daan decide.",
};

function mountEndScreen(props = {}, options = {}) {
  return mountSuspended(EndScreen, {
    props: { ...baseProps, ...props },
    ...options,
    global: { stubs },
  });
}
function button(wrapper, text) {
  return wrapper.findAll("button").find((b) => b.text().includes(text));
}

afterEach(() => vi.unstubAllGlobals());
```

Include these tests:

1. **Logged-out dialog and last-sentence feedback**, mount default props; assert `wrapper.get('[role="dialog"]').attributes("aria-modal")` is `"true"`, labelled heading (`aria-labelledby` points to an existing heading id), `tabindex="-1"`, text includes "Gefeliciteerd", "You got 9 out of 10 right.", "Best streak: 5", `trail`, "Last sentence", the last sentence translation and explanation, "Log in" and "to save your score!"; no Save button; no `[aria-live]` inside the last-sentence block; clicking Try again emits `tryAgain`.
2. **Copy success**, stub `navigator` with `clipboard.writeText` resolved mock; click "Copy result", await `flushPromises`; assert `writeText` called once with exact `shareText`, UI shows "Copied!" and copy status text; use fake timers to verify it resets after 2 seconds (optional but preferred).
3. **Copy failure**, stub `writeText` rejecting; click "Copy result", await `flushPromises`; expect not "Copied!", no clipboard success status, a failure message is present, and the trail text is still rendered.
4. **Save visibility and emissions**, for logged-in `bestStatus: "ready"`, `pastScore: 7`, `hasPastScore: true`, `score: 9`: shows "Your best score is 7 out of 10." and Save; clicking Save emits `save`. Re-mount with `pastScore: 9` (score 9) → no Save; with `saved: true` (score 9, past 7) → "Saved!" and no Save; with `hasPastScore: false, pastScore: 0, score: 0` → no Save.
5. **Best-lookup states and Retry**, logged-in `bestStatus: "loading"` shows "Checking your best score…" and no Save; `bestStatus: "error"` shows "Couldn't check your best score.", a Retry button emitting `retryBest`, and no Save even with score 10 vs past 7; `bestStatus: "ready", hasPastScore: false` shows "No saved score yet." and Save.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run app/components/Games/FietsOfSofa/__tests__/EndScreen.test.js`
Expected: FAIL, `EndScreen.vue` cannot be resolved.

- [ ] **Step 3: Implement `EndScreen.vue`**

Use the overlay layout from the spec (fixed `inset-0 z-50`, dimmed backdrop, scrollable flex centering, dark card `rounded-2xl bg-gray-800/95 p-6`, `role="dialog"`, `aria-modal="true"`, `aria-labelledby="fiets-end-title"`, `tabindex="-1"`; heading id on the h2 `🎉 Gefeliciteerd 🎉`). Focus the dialog on mount via a template ref + `nextTick`.

Content order: heading; logged-in best-score state or logged-out description + login link; "You got {{ score }} out of {{ total }} right."; "Best streak: {{ bestStreak }}"; `<PreviousSentence :sentence="lastSentence" :guess="lastGuess" :correct="lastCorrect" label="Last sentence" :live="false" />`; result trail (`guesses.map((g) => CHOICE_EMOJI[g]).join("")`); Copy result + Copy status; Save/Saved!/Retry/best status as applicable; Try again. Compute `shareText = computed(() => formatShareText(props.guesses, props.score, props.bestStreak))`.

Copy logic: set `copied = false`, `copyFailed = false`; require `navigator.clipboard?.writeText`, await it, then set `copied = true` with a 2 s reset timer cleared on unmount; any missing API or rejection sets `copyFailed = true` and leaves `copied` false. Render an `aria-live="polite"` status element for "Result copied" / "Couldn't copy result, select the result above instead." Use `UIButton` for Copy result, Save, Try again; use a small underlined native button for Retry.

Save visibility: `isLoggedIn && bestStatus === "ready" && !saved && score > 0 && score > pastScore`. Logged-in status copy:
- `loading`: "Checking your best score…"
- `error`: "Couldn't check your best score." + Retry button (emits `retryBest`)
- `ready`: `hasPastScore ? "Your best score is {pastScore} out of {total}." : "No saved score yet."`

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run app/components/Games/FietsOfSofa/__tests__/EndScreen.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/components/Games/FietsOfSofa/EndScreen.vue app/components/Games/FietsOfSofa/__tests__/EndScreen.test.js
git commit -m "feat(games): add Fiets of Sofa end screen"
```

---

### Task 4: The game page, persistence and integration tests

**Files:**
- Create: `app/pages/games/fiets-of-sofa.vue`
- Modify: `app/utils/seo.ts` (add `seoDescriptions["fiets-of-sofa"]`)
- Test: `app/pages/games/__tests__/fiets-of-sofa.test.js`

**Interfaces:**
- Consumes: Task 1 data/helpers (`fietsOfSofaSentences`, `ROUND_SIZE`, `INPUT_LOCK_MS`, `buildRound`, `isCorrect`, `nextStreak`, `BestLookupStatus`), Task 2 components, Task 3 `EndScreen`, existing `useScores`, `useUsers`, `REQUEST_STATUS`, `seoFor`, auto-imported `SharedContainer`, `UITitle`, `UIAccordion`, `UIButton`.
- Produces: route `/games/fiets-of-sofa`; page markup hooks `data-testid="sentence-card"`; `useSeoMeta(seoFor("fiets-of-sofa", "Fiets of Sofa"))`.

- [ ] **Step 1: Write the failing page integration tests**

`app/pages/games/__tests__/fiets-of-sofa.test.js`:

Stubs: `SharedContainer`, `UITitle`, `UIAccordion`, `NuxtLink`, and `UIButton` (emits click, renders slot). Use `createPinia`/`setActivePinia`, `useUsers`, `mountSuspended`, and `vi.stubGlobal("$fetch", fetchMock)` (see `detective.test.js`). Helper functions:

```js
const choiceNames = { fiets: "Fiets, cycling weather", sofa: "Sofa, stay inside" };

async function mountPage({ loggedIn = false, fetchImpl } = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);
  useUsers().userInfo = loggedIn ? { user: { id: "u1" } } : null;
  const fetchMock = fetchImpl ?? vi.fn(async () => {
    throw new Error("unexpected fetch");
  });
  vi.stubGlobal("$fetch", fetchMock);
  const wrapper = await mountSuspended(FietsOfSofaPage, {
    global: { plugins: [pinia], stubs },
  });
  return { wrapper, fetchMock };
}

function sentenceOnScreen(wrapper) {
  const card = wrapper.get('[data-testid="sentence-card"]').text();
  return fietsOfSofaSentences.find((s) => card.includes(s.dutchSentence));
}

async function choose(wrapper, answer, advanceLock = true) {
  const label = choiceNames[answer];
  const button = wrapper
    .findAll("button")
    .find((b) => b.attributes("aria-label") === label);
  await button.trigger("click");
  await vi.advanceTimersByTimeAsync(advanceLock ? INPUT_LOCK_MS + 5 : 0);
}
```

Use Vitest fake timers after mount (`vi.useFakeTimers()` + `vi.advanceTimersByTimeAsync(...)` to advance the 300 ms input lock and flush promise microtasks); restore real timers and unstub globals in `afterEach`.

Required tests:

1. **Logged-out full round with 10th feedback in the end screen**, mount logged-out with a `$fetch` mock that throws if called. Expect initial `Sentence: 1 / 10`, `Score: 0 · Streak: 0`, current sentence card, and the Previous sentence placeholder. Enable fake timers. For 10 rounds, read `sentenceOnScreen(wrapper)`, choose wrong on round index 4 and correct on the other 9; after rounds 0-8 assert the Previous sentence panel shows that sentence's translation, explanation, and "Correct" / "Not quite". After round 9 assert a dialog with "Gefeliciteerd", "You got 9 out of 10 right.", "Best streak: 5", the expected 10-emoji trail, "Last sentence" with the 10th sentence's translation, explanation and verdict, "Log in" + "to save your score!", and no Save button. Expect `fetchMock` not called.
2. **Input lock and Try again reset**, mount logged-out, enable fake timers. Choose the first sentence's correct answer without advancing the lock; immediately choose again (`advanceLock = false`) on the new sentence; expect still `Sentence: 2 / 10`, `Score: 1`, and Previous sentence still showing the first sentence's translation (the second click was ignored). Advance timers past `INPUT_LOCK_MS + 5`, choose the new current sentence's correct answer, expect `Sentence: 3 / 10` and `Score: 2`. Finish all 10 rounds, click Try again; expect no dialog, `Sentence: 1 / 10`, `Score: 0 · Streak: 0`, and the Previous sentence placeholder again.
3. **Logged-in loading → ready → update existing row**, logged-in mount; `$fetch` handles `/api/auth/session` → `{ user: { id: "u1" } }`, POST `/api/scores` → `{ success: true }`, and GET `/api/scores?...` with a deferred promise. Play all 10 correctly. The dialog opens immediately showing "Checking your best score…" and no Save. Resolve the GET with `{ success: true, data: [{ id: "score-1", score: "4" }] }`, flush via `vi.advanceTimersByTimeAsync(0)`; expect "Your best score is 4 out of 10." and Save. Click Save, flush; assert POST body equals `{ gameRoute: "games/fiets-of-sofa", score: 10, id: "score-1" }`, "Saved!" appears and Save disappears.
4. **Logged-in lookup failure → Retry → create new row**, logged-in mount; first GET `/api/scores?...` rejects; POST resolves success. Finish a 10/10 round; expect "Couldn't check your best score.", Retry, and no Save (even though score is 10). Change the mock so the next GET resolves `{ success: true, data: [] }`; click Retry, flush; expect "No saved score yet." and Save. Click Save, flush; assert POST body equals `{ gameRoute: "games/fiets-of-sofa", score: 10 }` (no `id`).

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run app/pages/games/__tests__/fiets-of-sofa.test.js`
Expected: FAIL, page cannot be resolved.

- [ ] **Step 3: Implement the page and SEO description**

Add to `app/utils/seo.ts`:

```ts
"fiets-of-sofa":
  "Play Fiets of Sofa: read Daan's Dutch weather small talk and decide whether it's cycling weather or sofa weather, a free game for Dutch learners.",
```

Implement `app/pages/games/fiets-of-sofa.vue`:

- Template: `SharedContainer` → `UITitle as="h1" orange="Fiets of" blue="Sofa"` → relative wrapper. Inside the wrapper:
  - `<EndScreen v-if="finished && lastAnswered" ... @save="saveScore" @retry-best="loadBestScore" @try-again="tryAgain" />` passing all Task 3 props (`total` = `round.length`, `guesses` from `results`, `bestStatus`, `pastScore`, `hasPastScore`, `saved`, `description` matching the intro).
  - Intro paragraph **exactly**: `Play Fiets of Sofa: help Daan decide whether the weather is good for cycling or better spent on the sofa.` with class `my-4 dark:text-white` (first `<p>` so Prisma meta extraction works).
  - `UIAccordion thin title="Instructions" text="Read Daan's sentence, then choose 🚲 Fiets or 🛋️ Sofa. Ten sentences per round."`
  - Stats row: left `Sentence: {{ Math.min(currentIndex + 1, round.length) }} / {{ round.length }}`; right `Score: {{ score }} · Streak: {{ streak }}`.
  - Play area (`mx-auto flex max-w-3xl flex-col items-center gap-8`): sentence card (`data-testid="sentence-card"`, large centred speech-bubble card with a small "👋 Daan" name cue and the Dutch sentence, reserved min-height) and two `ChoiceButton`s side by side in a centered flex row (`gap-6 sm:gap-10`, `role="group"` with aria-label), rendered while the current sentence exists; `<PreviousSentence v-if="!finished" ... />` receives `lastAnswered?.sentence ?? null`, `lastAnswered?.guess ?? null`, `lastAnswered?.correct ?? false`.
- Script: import components explicitly; `useSeoMeta(seoFor("fiets-of-sofa", "Fiets of Sofa"))`; `useScores()`, `useUsers()`, `REQUEST_STATUS`; `loggedIn = computed(() => isLogged())`.
- State: `round = ref(buildRound(fietsOfSofaSentences))`, `currentIndex`, `score`, `streak`, `bestStreak`, `results: ref<{ guess: FietsOfSofaAnswer; correct: boolean }[]>([])`, `finished`, `locked`, `bestStatus = ref<BestLookupStatus>("not-needed")`, `pastScore`, `hasPastScore`, `existingScoreId = ref<string | undefined>()`, `isSaved`. `currentSentence` = `round[currentIndex] ?? null`; `lastAnswered` = derived from `round[currentIndex - 1]` + `results[currentIndex - 1]`; `guesses` = `results.map(r => r.guess)`.
- `choose(guess)`: ignore when `finished` or `locked` or no current sentence; compute `correct = isCorrect(...)`; push result; update `score` (+1 if correct), `streak = nextStreak(streak, correct)`, `bestStreak = Math.max(bestStreak, streak)`, increment `currentIndex`. If the round is complete, set `finished = true`, clear lock timer/lock, and call `void loadBestScore()`. Otherwise set `locked = true` and a `setTimeout` of `INPUT_LOCK_MS` to unlock; clear any old timer; clear the timer on unmount.
- `loadBestScore()`: if not logged in set `bestStatus = "not-needed"` and return; else set `"loading"`, `await uScores.getScoreByGameAndCurrentUser("games/fiets-of-sofa")`; if `uScores.request === REQUEST_STATUS.ERROR` set `"error"` and return; pick the row with the highest `Number(row.score)` (or none) to set `pastScore`, `hasPastScore`, `existingScoreId`; set `"ready"`.
- `saveScore()`: guard logged-in, `bestStatus === "ready"`, not `isSaved`; `await uScores.saveScore("games/fiets-of-sofa", score.value, existingScoreId.value)`; if `uScores.request === REQUEST_STATUS.SUCCESS` set `isSaved = true`, `pastScore = score`, `hasPastScore = true`.
- `tryAgain()`: clear lock timer; reset round to a fresh `buildRound`, currentIndex/score/streak/bestStreak/results to initial values, `finished = false`, `locked = false`, `isSaved = false`, `bestStatus = "not-needed"`, `pastScore = 0`, `hasPastScore = false`, `existingScoreId = undefined`.

- [ ] **Step 4: Run the page tests and all new tests**

Run: `npx vitest run app/pages/games/__tests__/fiets-of-sofa.test.js app/components/Games/FietsOfSofa/__tests__ app/data/__tests__/fietsOfSofa.test.ts app/utils/__tests__/fietsOfSofa.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/pages/games/fiets-of-sofa.vue app/utils/seo.ts app/pages/games/__tests__/fiets-of-sofa.test.js
git commit -m "feat(games): add playable Fiets of Sofa page and score saving"
```

---

### Task 5: Discoverability, full verification, manual checks and PR

**Files:**
- Modify: `prisma/seed-games.ts` (icon default `"fiets-of-sofa": "fa6-solid:bicycle"`)
- Modify: `prisma/seed-games.cjs` (same icon default for parity)
- Modify: `prisma/__tests__/games-meta.test.ts` (add case)
- Modify: `README.md` (add Fiets of Sofa bullet under Game Modules)

**Interfaces:**
- Consumes: the page's `UITitle` and intro `<p>` from Task 4.
- Produces: seeded dashboard entry with name `Fiets of Sofa` and the intro description; docs updated.

- [ ] **Step 1: Add metadata test case and seed/README updates**

Add to `cases` in `prisma/__tests__/games-meta.test.ts`:

```ts
{
  slug: "fiets-of-sofa",
  name: "Fiets of Sofa",
  description:
    "Play Fiets of Sofa: help Daan decide whether the weather is good for cycling or better spent on the sofa.",
},
```

Add `"fiets-of-sofa": "fa6-solid:bicycle"` to `iconDefaults` in both seed scripts. Add `- **Fiets of Sofa**: Weather small talk, decide whether it is cycling weather or sofa weather.` to the README Game Modules list.

- [ ] **Step 2: Run the metadata test, full suite and build**

Run: `npx vitest run prisma/__tests__/games-meta.test.ts`
Expected: PASS (new case included).

Run: `npm test`
Expected: all tests pass.

Run: `npm run build`
Expected: build succeeds with no errors.

- [ ] **Step 3: Perform browser checks and capture screenshots**

Run the app (`npm run dev`) and check `/games/fiets-of-sofa`:

- Mobile viewport (~375×812): start screen, choose once and verify the next sentence + "Previous sentence" panel, finish a round and check the overlay fits/scrolls; nothing overflows horizontally; two choices are side by side.
- Desktop viewport: hover each emoji, glow + small animation; tab to each button, visible focus ring and same glow; press Enter/Space, guess registers; rapid click does not skip.
- Reduced motion emulation: no wiggle/lift transforms, glow/focus remain.
- Save start, feedback and end screenshots for the PR (store them in the OS temp directory, not the repo).
- If the local auth/database environment allows, verify logged-in Save, Try again, and the dashboard "Best score N"; otherwise note that this manual check needs the owner's environment and rely on the integration tests, calling it out in the PR.

- [ ] **Step 4: Commit the discoverability changes**

```bash
git add prisma/seed-games.ts prisma/seed-games.cjs prisma/__tests__/games-meta.test.ts README.md
git commit -m "chore(games): register and document Fiets of Sofa"
```

- [ ] **Step 5: Open the PR for owner review**

Push `feat/199-fiets-of-sofa` and open a PR titled `feat(games): add Fiets of Sofa weather guessing game`, body containing `Closes #199`, a summary, test/build results, screenshot references, the list of new Dutch sentences for native-speaker review, and a note that production seeding / live verification belong to the owner. Do not merge or deploy.
