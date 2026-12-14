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
    <div v-if="firstAnswer !== -1 && replyReady" class="ml-[52px] max-w-md">
      <p class="text-sm leading-relaxed">{{ explanation?.nl }}</p>
      <p
        v-if="disableTranslation"
        class="mt-1 text-xs italic leading-relaxed text-gray-500 dark:text-gray-400"
      >
        {{ explanation?.en }}
      </p>
    </div>
    <SpeechBubble
      v-if="firstAnswer !== -1"
      :key="answers.nl"
      :emoji="answerParts.emoji"
      :text="answerParts.text"
      :translation="disableTranslation ? answers.en : undefined"
      tone="speaker"
      typing-ms="750"
      @ready="replyReady = true"
    />
    <div v-if="replyReady" class="ml-[52px]">
      <UIButton @click="$emit('continue', true)">Continue</UIButton>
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

const answerParts = computed(() => splitEmoji(props.answers.nl));
const replyReady = ref(false);

watch(
  () => props.firstAnswer,
  (value) => {
    if (value === -1) replyReady.value = false;
  }
);
</script>
