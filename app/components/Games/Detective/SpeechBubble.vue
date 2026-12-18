<template>
  <div class="flex w-full items-start gap-3 text-left">
    <span
      aria-hidden="true"
      class="flex size-10 shrink-0 items-center justify-center rounded-full text-lg"
      :class="tone === 'speaker' ? 'bg-main-orange/15' : 'bg-gray-200 dark:bg-slate-600'"
    >
      {{ emoji }}
    </span>
    <div
      class="flex-1 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm"
      :class="
        tone === 'speaker'
          ? 'bg-main-orange/10 dark:bg-main-orange/20'
          : 'bg-gray-100 dark:bg-slate-700'
      "
    >
      <span v-if="isTyping" class="sr-only">{{ text }}</span>
      <p v-if="isTyping" class="flex items-center gap-1 py-1" aria-hidden="true">
        <span
          v-for="dot in 3"
          :key="dot"
          class="size-2 rounded-full bg-gray-400 motion-safe:animate-bounce dark:bg-gray-300"
          :style="{ animationDelay: `${(dot - 1) * 150}ms` }"
        />
      </p>
      <p
        v-else
        class="text-base leading-relaxed text-gray-900 dark:text-white"
      >
        <slot>{{ text }}</slot>
      </p>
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
const props = withDefaults(
  defineProps<{
    emoji: string;
    text: string;
    translation?: string;
    tone?: "detective" | "speaker";
    typingMs?: number;
  }>(),
  { translation: undefined, tone: "detective", typingMs: 0 }
);

const emit = defineEmits<{
  ready: [];
}>();

const isTyping = ref(props.typingMs > 0);
let timer: ReturnType<typeof setTimeout> | undefined;

onMounted(() => {
  if (!isTyping.value) {
    emit("ready");
    return;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
