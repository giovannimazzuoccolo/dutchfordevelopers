<template>
  <div class="mx-auto flex w-full max-w-xl flex-col gap-4">
    <div v-if="firstAnswer !== -1">
      <span
        class="inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold"
        :class="
          firstAnswer === 1
            ? 'bg-emerald-500/10 text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-400'
            : 'bg-red-500/10 text-red-700 ring-1 ring-inset ring-red-500/25 dark:text-red-400'
        "
      >
        {{ firstAnswer === 1 ? "Correct!" : "Not correct!" }}
      </span>
    </div>
    <div v-if="firstAnswer !== -1">
      <GamesDetectiveAutoreveal :delay="2">
        <div class="flex flex-col gap-4">
          <SpeechBubble
            :emoji="solutionParts.emoji"
            :text="solutionParts.text"
            tone="detective"
          />
          <div class="ml-[52px] max-w-md">
            <p class="text-sm leading-relaxed">{{ explanation?.nl }}</p>
            <p
              v-if="disableTranslation"
              class="mt-1 text-xs italic leading-relaxed text-gray-500 dark:text-gray-400"
            >
              {{ explanation?.en }}
            </p>
          </div>
          <SpeechBubble
            :emoji="answerParts.emoji"
            :text="answerParts.text"
            :translation="disableTranslation ? answers.en : undefined"
            tone="speaker"
          />
          <div class="ml-[52px]">
            <UIButton @click="$emit('continue', true)">Continue</UIButton>
          </div>
        </div>
      </GamesDetectiveAutoreveal>
    </div>
  </div>
</template>
<script setup lang="ts">
import SpeechBubble from "./SpeechBubble.vue";

interface Answers {
  en: string
  nl: string
}

const props = defineProps({
  firstAnswer: Number,
  solution: String,
  explanation: {
    type: Object as () => { nl: string; en: string },
    required: false,
  },
  answers: {
    required: true,
    type: Object as () => Answers
  },
  continue: Function,
  disableTranslation: Boolean
});

function splitEmoji(value?: string) {
  const parts = (value ?? "").trim().split(/\s+/).filter(Boolean);
  return { emoji: parts[0] ?? "💬", text: parts.slice(1).join(" ") };
}

const solutionParts = computed(() => splitEmoji(props.solution));
const answerParts = computed(() => splitEmoji(props.answers.nl));
</script>
