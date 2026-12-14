<template>
    <div class="flex justify-center flex-col gap-6 items-center">
        <div v-if="act" class="text-center">
            <p class="text-sm font-bold uppercase tracking-wide text-main-orange">Akte {{ act.number }} — {{ act.title }}</p>
            <button
                type="button"
                class="text-xs italic text-gray-500 underline underline-offset-2 hover:text-main-orange dark:text-gray-400"
                :aria-expanded="showActEnglish"
                @click="showActEnglish = !showActEnglish"
            >
                {{ showActEnglish ? "Nederlands" : "English" }}
            </button>
            <p v-if="showActEnglish" class="text-xs italic text-gray-500 dark:text-gray-400">Act {{ act.number }} — {{ act.titleEn }}</p>
        </div>
        <GamesDetectiveAutoreveal v-if="!answered" :delay="2 + round">
            <small
                >{{ phrases.nl }} <br />
                <span v-if="disableTranslation" class="text-xs"> {{ phrases.en }}</span></small
            >
        </GamesDetectiveAutoreveal>
        <GamesDetectiveAutoreveal v-if="!answered" :delay="3 + round">
            <select
                class="border border-solid border-black dark:text-black p-2 m-2 rounded"
                v-model="selection"
            >
                <optgroup :label="questions[0].en" />
                <option>
                    {{ questions[0].nl }}
                </option>
                <option>
                    {{ questions[1].nl }}
                </option>
            </select>
            <UIButton @click="$emit('onSelection', selection)">Select</UIButton>
            <br />
        </GamesDetectiveAutoreveal>
    </div>
</template>
<script setup lang="ts">
import type { DetectiveAct } from "~/data/detective";

interface Phrases {
    en: string;
    nl: string;
}

type Questions = Phrases[];

const selection = ref("");
const showActEnglish = ref(false);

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

watch(
    () => props.act?.number,
    () => {
        showActEnglish.value = false;
    }
);
</script>
