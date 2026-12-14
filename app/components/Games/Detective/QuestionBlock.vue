<template>
    <div class="flex justify-center flex-col gap-6 items-center">
        <div v-if="act" class="text-center">
            <p class="text-sm font-bold uppercase tracking-wide text-main-orange">Act {{ act.number }} — {{ act.title }}</p>
            <p><small>{{ act.objective.nl }}</small></p>
        </div>
        <GamesDetectiveAutoreveal :delay="1 + round">
            🕵️ Je bent een detective<br />
            <span v-if="disableTranslation">
                <small class="text-xs"> <em>You are a detective</em></small></span
            >
        </GamesDetectiveAutoreveal>
        <GamesDetectiveAutoreveal :delay="2 + round">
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

const props = defineProps({
    act: {
        required: false,
        type: Object as () => DetectiveAct,
    },
    round: {
      required: true,
      type: Number,
    },
    phrases: {
        required: true,
        type: Object as () => Phrases,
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
</script>
