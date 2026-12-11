<template>
  <span
    class="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide"
    :class="variantClasses"
  >
    <slot>{{ displayText }}</slot>
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";

type BadgeVariant = "orange" | "blue" | "green" | "gray";

const props = withDefaults(
  defineProps<{
    text?: string;
    level?: string;
    variant?: BadgeVariant;
  }>(),
  {
    text: undefined,
    level: undefined,
    variant: "orange",
  }
);

const displayText = computed(() => props.text ?? props.level);

const variantClasses = computed(() => {
  const effective: BadgeVariant =
    props.level === "A1"
      ? "green"
      : props.level === "A2"
        ? "blue"
        : props.variant;

  switch (effective) {
    case "green":
      return "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-900 dark:text-emerald-200";
    case "blue":
      return "border-main-blue/30 bg-main-blue/10 text-main-blue dark:border-main-blue-light/40 dark:bg-main-blue-light/10 dark:text-main-blue-light";
    case "gray":
      return "border-gray-300 bg-gray-100 text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300";
    default:
      return "border-main-orange/40 bg-main-orange/10 text-main-orange dark:border-main-orange/50 dark:bg-main-orange/20";
  }
});
</script>
