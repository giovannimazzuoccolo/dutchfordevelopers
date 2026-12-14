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
      <p class="text-base leading-relaxed text-gray-900 dark:text-white">
        <slot>{{ text }}</slot>
      </p>
      <p
        v-if="translation"
        class="mt-1 text-xs italic leading-relaxed text-gray-500 dark:text-gray-300"
      >
        {{ translation }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    emoji: string;
    text: string;
    translation?: string;
    tone?: "detective" | "speaker";
  }>(),
  { translation: undefined, tone: "detective" }
);
</script>
