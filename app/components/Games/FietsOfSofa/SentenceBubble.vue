<template>
  <div
    data-testid="sentence-card"
    class="flex min-h-28 w-full items-start justify-start"
  >
    <div
      class="relative max-w-[85%] rounded-2xl rounded-tl-sm bg-main-orange/10 px-4 py-3 text-left shadow-sm dark:bg-main-orange/20"
    >
      <span v-if="isTyping" class="sr-only">{{ text }}</span>
      <p
        data-testid="sentence-text"
        class="text-lg leading-relaxed text-gray-900 dark:text-white sm:text-xl md:text-2xl"
        :class="{
          invisible: isTyping,
          'sentence-text-in': !isTyping && !skippedAnimation,
        }"
        :aria-hidden="isTyping ? 'true' : undefined"
      >
        {{ text }}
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

const props = withDefaults(
  defineProps<{
    text: string;
    typingMs?: number;
  }>(),
  { typingMs: 0 },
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
.sentence-text-in {
  animation: sentence-text-in 220ms ease-out both;
}

@keyframes sentence-text-in {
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
  .sentence-text-in {
    animation: none;
  }
}
</style>
