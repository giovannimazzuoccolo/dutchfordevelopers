<template>
    <div class="mx-auto flex w-full max-w-xl flex-col gap-4">
        <div v-if="act" class="text-left">
            <p class="text-sm font-bold uppercase tracking-wide text-main-orange">Akte {{ act.number }} — {{ act.title }}</p>
            <p v-if="disableTranslation" class="mt-0.5 text-xs italic text-gray-500 dark:text-gray-400">Act {{ act.number }} — {{ act.titleEn }}</p>
        </div>
        <GamesDetectiveAutoreveal v-if="!answered" :delay="2 + round">
            <SpeechBubble
                :emoji="introParts.emoji"
                :text="introParts.text"
                :translation="disableTranslation ? phrases.en : undefined"
            />
        </GamesDetectiveAutoreveal>
        <GamesDetectiveAutoreveal v-if="!answered" :delay="3 + round">
            <div class="flex flex-col gap-2 min-[640px]:pl-[52px] sm:flex-row sm:items-center">
                <select
                    v-model="selection"
                    aria-label="Kies je zin"
                    class="min-h-11 flex-1 rounded-xl border border-gray-300 bg-white px-3 text-base text-gray-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                >
                    <optgroup :label="questions[0].en" />
                    <option>
                        {{ questions[0].nl }}
                    </option>
                    <option>
                        {{ questions[1].nl }}
                    </option>
                </select>
                <UIButton class="min-h-11" @click="$emit('onSelection', selection)">Select</UIButton>
            </div>
            <br />
        </GamesDetectiveAutoreveal>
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

const selection = ref("");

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
    disableTranslation: {
        required: true,
        type: Boolean,
    },
});

function splitEmoji(value: string) {
    const parts = value.trim().split(/\s+/);
    return { emoji: parts[0] ?? "💬", text: parts.slice(1).join(" ") };
}

const introParts = computed(() => splitEmoji(props.phrases.nl));
</script>
