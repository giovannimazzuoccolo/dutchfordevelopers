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
        Gefeliciteerd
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

      <p v-else class="text-center text-sm text-gray-200">
        <NuxtLink to="/login" class="text-main-orange underline"
          >Log in</NuxtLink
        >
        to save your score!
      </p>

      <p class="text-center text-lg font-bold text-white">
        You got {{ score }} out of {{ total }} right.
      </p>

      <PreviousSentence
        :sentence="lastSentence"
        :guess="lastGuess"
        :correct="lastCorrect"
        label="Last sentence"
        :live="false"
      />

      <div class="flex flex-wrap items-center justify-center gap-4">
        <template v-if="isLoggedIn && bestStatus === 'ready'">
          <p v-if="saved" class="px-4 py-2 font-bold text-white">Saved!</p>
          <UIButton
            v-else-if="canSave"
            :disabled="saving"
            @click="emit('save')"
            >{{ saving ? "Saving…" : "Save" }}</UIButton
          >
        </template>
        <UIButton @click="emit('tryAgain')">Try again</UIButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from "vue";
import PreviousSentence from "./PreviousSentence.vue";
import type { FietsOfSofaAnswer, FietsOfSofaSentence } from "~/data/fietsOfSofa";
import type { BestLookupStatus } from "~/utils/fietsOfSofa";

const props = defineProps<{
  score: number;
  total: number;
  lastSentence: FietsOfSofaSentence;
  lastGuess: FietsOfSofaAnswer;
  lastCorrect: boolean;
  isLoggedIn: boolean;
  bestStatus: BestLookupStatus;
  pastScore: number;
  hasPastScore: boolean;
  saved: boolean;
  saving: boolean;
}>();

const emit = defineEmits<{
  save: [];
  retryBest: [];
  tryAgain: [];
}>();

const dialog = ref<HTMLElement | null>(null);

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
</script>
