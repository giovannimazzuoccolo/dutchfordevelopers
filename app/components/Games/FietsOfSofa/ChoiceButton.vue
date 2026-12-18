<template>
  <button
    type="button"
    class="choice-button flex aspect-square w-32 min-[380px]:w-36 sm:w-44 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-gray-200 bg-white shadow-sm transition duration-200 ease-out dark:border-slate-700 dark:bg-slate-800 sm:gap-3"
    :aria-label="accessibleNames[answer]"
    @click="emit('select', answer)"
  >
    <span
      class="choice-emoji text-6xl leading-none sm:text-7xl"
      aria-hidden="true"
    >
      {{ CHOICE_EMOJI[answer] }}
    </span>
    <span
      class="choice-label text-sm font-bold uppercase tracking-widest text-main-blue dark:text-main-blue-light"
    >
      {{ CHOICE_LABEL[answer] }}
    </span>
  </button>
</template>

<script setup lang="ts">
import type { FietsOfSofaAnswer } from "~/data/fietsOfSofa";
import { CHOICE_EMOJI, CHOICE_LABEL } from "~/utils/fietsOfSofa";

const props = defineProps<{
  answer: FietsOfSofaAnswer;
}>();

const emit = defineEmits<{
  select: [answer: FietsOfSofaAnswer];
}>();

const accessibleNames: Record<FietsOfSofaAnswer, string> = {
  fiets: "Fiets — cycling weather",
  sofa: "Sofa — stay inside",
};
</script>

<style scoped>
.choice-button {
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.choice-button:focus-visible {
  outline: 3px solid var(--color-main-orange);
  outline-offset: 4px;
  border-color: var(--color-main-orange);
  transform: translateY(-4px) scale(1.04);
  box-shadow:
    0 0 0 6px color-mix(in srgb, var(--color-main-orange) 16%, transparent),
    0 0 36px color-mix(in srgb, var(--color-main-orange) 50%, transparent);
}

.choice-button:focus-visible .choice-emoji {
  animation: choice-wiggle 420ms ease-in-out;
}

.choice-button:active {
  transform: scale(0.95);
  border-color: var(--color-main-orange);
  box-shadow: 0 0 22px color-mix(in srgb, var(--color-main-orange) 42%, transparent);
}

@media (hover: hover) {
  .choice-button:hover {
    border-color: var(--color-main-orange);
    background-color: color-mix(in srgb, var(--color-main-orange) 8%, white);
    transform: translateY(-4px) scale(1.04);
    box-shadow:
      0 0 0 6px color-mix(in srgb, var(--color-main-orange) 16%, transparent),
      0 0 36px color-mix(in srgb, var(--color-main-orange) 50%, transparent);
  }

  .choice-button:hover .choice-emoji {
    animation: choice-wiggle 420ms ease-in-out;
  }

  :global(.dark) .choice-button:hover {
    background-color: color-mix(in srgb, var(--color-main-orange) 12%, #1e293b);
  }
}

@keyframes choice-wiggle {
  0%,
  100% {
    transform: translateY(0) rotate(0deg) scale(1);
  }
  25% {
    transform: translateY(-6px) rotate(-8deg) scale(1.08);
  }
  50% {
    transform: translateY(-2px) rotate(0deg) scale(1.12);
  }
  75% {
    transform: translateY(-5px) rotate(8deg) scale(1.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .choice-button,
  .choice-button:hover,
  .choice-button:focus-visible,
  .choice-button:active {
    transform: none;
    transition:
      box-shadow 150ms ease,
      border-color 150ms ease,
      background-color 150ms ease;
  }

  .choice-button:hover .choice-emoji,
  .choice-button:focus-visible .choice-emoji {
    animation: none;
  }
}
</style>
