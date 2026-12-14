<template>
    <div class="mx-auto flex w-full max-w-xl flex-col gap-4">
        <div v-if="act" class="text-left">
            <p class="text-sm font-bold uppercase tracking-wide text-main-orange">Akte {{ act.number }} — {{ act.title }}</p>
            <p v-if="disableTranslation" class="mt-0.5 text-xs italic text-gray-500 dark:text-gray-400">Act {{ act.number }} — {{ act.titleEn }}</p>
        </div>
        <SpeechBubble
            v-if="!answered"
            :key="phrases.nl"
            :emoji="introParts.emoji"
            :text="introParts.text"
            :translation="disableTranslation ? phrases.en : undefined"
            typing-ms="750"
            @ready="contextReady = true"
        />
        <div v-if="contextReady" class="flex flex-col gap-2 min-[640px]:pl-[52px]">
            <button
                v-for="option in displayOptions"
                :key="option.nl"
                type="button"
                :disabled="answered"
                class="min-h-11 w-full rounded-2xl rounded-tl-sm px-4 py-3 text-left text-base leading-relaxed shadow-sm transition-all duration-200"
                :class="optionClasses(option.nl)"
                @click="$emit('onSelection', option.nl)"
            >
                <span v-if="answered && option.nl === solution" aria-hidden="true">✓ </span>
                <span v-else-if="answered && option.nl === selectedAnswer" aria-hidden="true">✗ </span>
                {{ optionText(option.nl) }}
            </button>
        </div>
    </div>
</template>
<script setup lang="ts">
import type { DetectiveAct } from "~/data/detective";
import SpeechBubble from "./SpeechBubble.vue";

interface Phrases {
    en: string;
    nl: string;
}

type Questions = Phrases[];

const props = defineProps({
    act: {
        required: false,
        type: Object as () => DetectiveAct,
    },
    phrases: {
        required: true,
        type: Object as () => Phrases,
    },
    round: {
      required: true,
      type: Number,
    },
    questions: {
        required: true,
        type: Object as () => Questions,
    },
    onSelection: Function,
    answered: {
        required: false,
        type: Boolean,
        default: false,
    },
    selectedAnswer: {
        required: false,
        type: String,
        default: "",
    },
    solution: {
        required: false,
        type: String,
        default: "",
    },
    disableTranslation: {
        required: true,
        type: Boolean,
    },
});

function splitEmoji(value: string) {
    const parts = value.trim().split(/\s+/);
    return { emoji: parts[0] ?? "💬", text: parts.slice(1).join(" ") };
}

function optionText(value: string) {
    return splitEmoji(value).text;
}

const introParts = computed(() => splitEmoji(props.phrases.nl));

const contextReady = ref(props.answered);
watch(
    () => props.phrases.nl,
    () => {
        contextReady.value = false;
    }
);

const displayOptions = computed(() => {
    if (!props.answered) return props.questions;
    // After answering, show the correct bubble last (at the bottom),
    // below the player's choice for easy comparison.
    return [...props.questions].sort((a, b) =>
        a.nl === props.solution ? 1 : b.nl === props.solution ? -1 : 0
    );
});

function optionClasses(nl: string) {
    if (!props.answered) {
        return "bg-main-orange/10 text-gray-900 ring-1 ring-main-orange/20 hover:bg-main-orange/20 hover:ring-main-orange/40 dark:bg-slate-700 dark:text-white";
    }
    if (nl === props.solution) {
        return "bg-emerald-500/10 font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-300";
    }
    if (nl === props.selectedAnswer) {
        return "bg-red-500/10 text-red-700 ring-1 ring-inset ring-red-500/25 dark:text-red-300";
    }
    return "bg-gray-100 text-gray-500 opacity-60 dark:bg-slate-700 dark:text-gray-400";
}
</script>
