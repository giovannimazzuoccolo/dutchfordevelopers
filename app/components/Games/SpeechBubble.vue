<template>
  <div
    class="flex w-full items-start text-left"
    :class="emoji ? 'gap-3' : ''"
  >
    <span
      v-if="emoji"
      aria-hidden="true"
      class="flex size-10 shrink-0 items-center justify-center rounded-full text-lg"
      :class="
        tone === 'speaker'
          ? 'bg-main-orange/15'
          : 'bg-gray-200 dark:bg-slate-600'
      "
    >
      {{ emoji }}
    </span>
    <div
      class="relative rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm"
      :class="[
        tone === 'speaker'
          ? 'bg-main-orange/10 dark:bg-main-orange/20'
          : 'bg-gray-100 dark:bg-slate-700',
        fitContent ? 'max-w-[85%]' : 'flex-1',
      ]"
    >
      <span v-if="isTyping" class="sr-only">{{ text }}</span>
      <p
        data-testid="speech-bubble-text"
        class="leading-relaxed text-gray-900 dark:text-white"
        :class="[
          size === 'large' ? 'text-lg sm:text-xl md:text-2xl' : 'text-base',
          {
            invisible: isTyping,
            'speech-text-in': !isTyping && !skippedAnimation,
          },
        ]"
        :aria-hidden="isTyping ? 'true' : undefined"
      >
        <slot>{{ text }}</slot>
      </p>
      <p
        v-if="isTyping"
        class="absolute inset-0 flex items-center gap-1.5 px-4"
        aria-hidden="true"
      >
        <span
          v-for="dot in 3"
          :key="dot"
          class="size-2 rounded-full bg-gray-400 motion-safe:animate-bounce dark:bg-gray-300"
          :style="{ animationDelay: `${(dot - 1) * 150}ms` }"
        />
      </p>
      <div
        v-if="$slots.actions"
        class="mt-2 flex items-center justify-end"
        :class="{ invisible: isTyping }"
        :aria-hidden="isTyping ? 'true' : undefined"
        :inert="isTyping || undefined"
      >
        <slot name="actions" />
      </div>
      <p
        v-if="!isTyping && translation"
        class="mt-1 text-xs italic leading-relaxed text-gray-500 dark:text-gray-300"
      >
        {{ translation }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

const props = withDefaults(
  defineProps<{
    emoji?: string;
    text: string;
    translation?: string;
    tone?: "detective" | "speaker";
    typingMs?: number;
    size?: "base" | "large";
    fitContent?: boolean;
  }>(),
  {
    emoji: undefined,
    translation: undefined,
    tone: "detective",
    typingMs: 0,
    size: "base",
    fitContent: false,
  },
);

const emit = defineEmits<{
  ready: [];
}>();

const reduceMotion =
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const skippedAnimation = ref(false);
const isTyping = ref(props.typingMs > 0);
let timer: ReturnType<typeof setTimeout> | undefined;

onMounted(() => {
  if (!isTyping.value) {
    emit("ready");
    return;
  }
  if (reduceMotion) {
    skippedAnimation.value = true;
    isTyping.value = false;
    emit("ready");
    return;
  }
  timer = setTimeout(() => {
    isTyping.value = false;
    emit("ready");
  }, props.typingMs);
});

onUnmounted(() => {
  if (timer) clearTimeout(timer);
});
</script>

<style scoped>
.speech-text-in {
  animation: speech-text-in 220ms ease-out both;
}

@keyframes speech-text-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .speech-text-in {
    animation: none;
  }
}
</style>
