<template>
  <div
    ref="dialog"
    class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-700/80 p-4 backdrop-blur-l"
    role="dialog"
    aria-modal="true"
    aria-labelledby="fiets-end-title"
    tabindex="-1"
  >
    <div
      class="my-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl bg-gray-800/95 p-6 shadow-2xl"
    >
      <h2
        id="fiets-end-title"
        class="text-center text-2xl font-bold uppercase leading-tight text-main-orange sm:text-4xl md:text-5xl"
      >
        🎉 Gefeliciteerd 🎉
      </h2>

      <template v-if="isLoggedIn">
        <p
          v-if="bestStatus === 'loading'"
          class="text-center text-sm text-gray-300"
        >
          Checking your best score…
        </p>
        <div
          v-else-if="bestStatus === 'error'"
          class="flex flex-col items-center gap-1 text-center text-sm text-gray-300"
        >
          <p>Couldn't check your best score.</p>
          <button
            type="button"
            class="text-main-orange underline transition hover:text-white"
            @click="emit('retryBest')"
          >
            Retry
          </button>
        </div>
        <p
          v-else-if="bestStatus === 'ready'"
          class="text-center text-sm text-gray-300"
        >
          {{
            hasPastScore
              ? `Your best score is ${pastScore} out of ${total}.`
              : "No saved score yet."
          }}
        </p>
      </template>

      <template v-else>
        <p class="text-center text-sm text-gray-200">
          {{ description }}
        </p>
        <p class="text-center text-sm text-gray-200">
          <NuxtLink to="/login" class="text-main-orange underline"
            >Log in</NuxtLink
          >
          to save your score!
        </p>
      </template>

      <p class="text-center text-lg font-bold text-white">
        You got {{ score }} out of {{ total }} right.
      </p>
      <p class="text-center text-sm text-gray-300">
        Best streak: {{ bestStreak }}
      </p>

      <PreviousSentence
        :sentence="lastSentence"
        :guess="lastGuess"
        :correct="lastCorrect"
        label="Last sentence"
        :live="false"
      />

      <p
        data-testid="result-trail"
        class="select-all text-center text-2xl tracking-[0.2em]"
        aria-label="Your choices"
      >
        {{ trail }}
      </p>

      <div class="flex flex-wrap items-center justify-center gap-4">
        <UIButton @click="copyResult">{{
          copied ? "Copied!" : "Copy result"
        }}</UIButton>
        <template v-if="isLoggedIn && bestStatus === 'ready'">
          <p v-if="saved" class="px-4 py-2 font-bold text-white">Saved!</p>
          <UIButton v-else-if="canSave" @click="emit('save')">Save</UIButton>
        </template>
        <UIButton @click="emit('tryAgain')">Try again</UIButton>
      </div>

      <p
        class="min-h-5 text-center text-xs"
        :class="copyFailed ? 'text-red-300' : 'text-gray-300'"
        role="status"
        aria-live="polite"
      >
        {{
          copyFailed
            ? "Couldn't copy result — select the result above instead."
            : copied
              ? "Result copied"
              : ""
        }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import PreviousSentence from "./PreviousSentence.vue";
import type { FietsOfSofaAnswer, FietsOfSofaSentence } from "~/data/fietsOfSofa";
import {
  CHOICE_EMOJI,
  formatShareText,
  type BestLookupStatus,
} from "~/utils/fietsOfSofa";

const props = withDefaults(
  defineProps<{
    score: number;
    total: number;
    bestStreak: number;
    guesses: FietsOfSofaAnswer[];
    lastSentence: FietsOfSofaSentence;
    lastGuess: FietsOfSofaAnswer;
    lastCorrect: boolean;
    isLoggedIn: boolean;
    bestStatus: BestLookupStatus;
    pastScore: number;
    hasPastScore: boolean;
    saved: boolean;
    description?: string;
  }>(),
  {
    description:
      "Play Fiets of Sofa: help Daan decide whether the weather is good for cycling or better spent on the sofa.",
  },
);

const emit = defineEmits<{
  save: [];
  retryBest: [];
  tryAgain: [];
}>();

const dialog = ref<HTMLElement | null>(null);
const copied = ref(false);
const copyFailed = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

const shareText = computed(() =>
  formatShareText(props.guesses, props.score, props.bestStreak),
);
const trail = computed(() =>
  props.guesses.map((guess) => CHOICE_EMOJI[guess]).join(""),
);
const canSave = computed(
  () =>
    props.isLoggedIn &&
    props.bestStatus === "ready" &&
    !props.saved &&
    props.score > 0 &&
    props.score > props.pastScore,
);

onMounted(() => {
  void nextTick(() => dialog.value?.focus());
});

onUnmounted(() => {
  if (copiedTimer) clearTimeout(copiedTimer);
});

async function copyResult() {
  copied.value = false;
  copyFailed.value = false;
  if (copiedTimer) clearTimeout(copiedTimer);

  try {
    const writeText = navigator.clipboard?.writeText;
    if (!writeText) throw new Error("Clipboard unavailable");
    await writeText.call(navigator.clipboard, shareText.value);
    copied.value = true;
    copiedTimer = setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    copied.value = false;
    copyFailed.value = true;
  }
}
</script>
