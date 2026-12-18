<template>
  <section
    data-testid="previous-sentence"
    class="w-full rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-3 text-left text-sm text-gray-700 shadow-sm dark:border-slate-700 dark:bg-slate-800/70 dark:text-gray-200"
  >
    <h2 class="text-xs font-bold uppercase tracking-widest text-main-orange">
      {{ label }}
    </h2>

    <div
      :aria-live="live ? 'polite' : undefined"
      class="mt-2 flex flex-col gap-1.5"
    >
      <p
        class="flex flex-wrap items-center gap-x-2 font-semibold"
        :class="
          correct
            ? 'text-emerald-700 dark:text-emerald-300'
            : 'text-red-700 dark:text-red-300'
        "
      >
        <span aria-hidden="true">{{ correct ? "✓" : "✗" }}</span>
        <span>{{ correct ? "Correct" : "Not quite" }}</span>
      </p>
      <p class="leading-relaxed">
        You picked {{ choiceText(guess) }}<template v-if="!correct"
          >; the answer was {{ choiceText(sentence.answer) }}</template
        >.
      </p>
      <p class="leading-relaxed text-gray-900 dark:text-white">
        {{ sentence.translation }}
      </p>
      <p class="leading-relaxed text-gray-600 dark:text-gray-300">
        {{ sentence.explanation }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { FietsOfSofaAnswer, FietsOfSofaSentence } from "~/data/fietsOfSofa";
import { CHOICE_EMOJI, CHOICE_LABEL } from "~/utils/fietsOfSofa";

const props = withDefaults(
  defineProps<{
    sentence: FietsOfSofaSentence;
    guess: FietsOfSofaAnswer;
    correct: boolean;
    label?: string;
    live?: boolean;
  }>(),
  {
    label: "Previous sentence",
    live: true,
  },
);

function choiceText(answer: FietsOfSofaAnswer) {
  return `${CHOICE_EMOJI[answer]} ${CHOICE_LABEL[answer]}`;
}
</script>
