<template>
  <span
    class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium"
    :class="variantClasses"
  >
    <slot>{{ displayText }}</slot>
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";

type BadgeVariant = "neutral" | "orange" | "blue" | "green" | "gray";

const props = withDefaults(
  defineProps<{
    text?: string;
    level?: string;
    variant?: BadgeVariant;
  }>(),
  {
    text: undefined,
    level: undefined,
    variant: "neutral",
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
      return "bg-emerald-500/10 text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-400";
    case "blue":
      return "bg-sky-500/10 text-sky-700 ring-1 ring-inset ring-sky-500/25 dark:text-sky-400";
    case "orange":
      return "bg-main-orange/10 text-orange-700 ring-1 ring-inset ring-main-orange/25 dark:text-orange-400";
    default:
      // neutral (and gray alias): Nuxt UI neutral/subtle equivalent
      return "bg-neutral-100 text-neutral-700 ring-1 ring-inset ring-neutral-500/20 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-400/20";
  }
});
</script>
