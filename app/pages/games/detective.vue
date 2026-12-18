<template>
    <SharedContainer>
        <UITitle as="h1" orange="De" blue="Detective" />
        <div class="relative">
            <div
                v-if="success && showSuccess"
                class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-700/80 p-4 backdrop-blur-l"
                role="dialog"
                aria-modal="true"
                aria-labelledby="detective-success-title"
            >
                <div
                    class="my-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl bg-gray-800/95 p-6 shadow-2xl"
                >
                    <h2
                        id="detective-success-title"
                        class="text-3xl md:text-5xl text-bold text-main-orange uppercase text-center"
                    >
                        🎉 Gefeliciteerd 🎉
                    </h2>
                    <p class="text-white text-center">
                        You selected
                        {{ correctSentences }} correct sentences<template v-if="isLogged()">, the previous
                        best score was {{ pastScore }} sentences</template>!
                    </p>
                    <p v-if="!isLogged()" class="text-white text-center px-4">
                        <NuxtLink to="/login" class="underline text-main-orange">Log in</NuxtLink>
                        to save your score!
                    </p>
                    <div class="flex flex-wrap items-center justify-center gap-4">
                        <UIButton v-if="checkIfScoreIsBetter()" @click="saveScore"
                            >Save
                        </UIButton>
                        <UIButton @click="tryAgain">Try again</UIButton>
                        <button
                            type="button"
                            class="text-main-orange underline hover:text-white transition ease-in-out"
                            @click="showSuccess = false"
                        >
                            View conversation
                        </button>
                    </div>
                </div>
            </div>
            <p class="my-4 dark:text-white">
                Be a detective! Discover who stole the Queen's crown. Be
                careful! Use the stressed form only when you are sure about the
                culprit. (5 acts, 6 questions)
            </p>
            <UIAccordion
                compact
                title="Instructions"
                text="Select which question you want to ask. Be formal with the Queen!"
            />
            <div class="flex my-4 dark:text-white justify-between">
                <p>
                    Correct sentences:
                    <strong>{{ correctSentences }}</strong>
                </p>
                <p
                    v-if="!disableTranslations"
                    @click="triggerTranslations"
                    class="cursor-pointer hover:underline"
                >
                    Disable English translations
                </p>
                <p
                    v-if="disableTranslations"
                    @click="triggerTranslations"
                    class="cursor-pointer hover:underline"
                >
                    Enable English Translations
                </p>
            </div>
            <div class="flex flex-col gap-8">
                <template v-for="(phrase, idx) in text.slice(0, revealedCount)" :key="idx">
                    <div class="flex flex-col gap-4">
                        <QuestionBlock
                            :key="`q-${idx}`"
                            :round="idx"
                            :act="actFor(idx)"
                            :phrases="phrase.intro"
                            :questions="phrase.questions"
                            @onSelection="checkSelection(idx, $event)"
                            :answered="answers[idx] !== null"
                            :selected-answer="answers[idx] ?? ''"
                            :solution="phrase.solution"
                            :disableTranslation="!disableTranslations"
                        />
                        <AnswerFeedback
                            v-if="answers[idx]"
                            :first-answer="answers[idx] === phrase.solution ? 1 : 0"
                            :explanation="phrase.explanation"
                            :answers="phrase.answer"
                            @continue="continueFrom(idx)"
                            :disableTranslation="!disableTranslations"
                        />
                    </div>
                </template>
            </div>
        </div>
        <UIButton
            v-if="success && !showSuccess"
            class="fixed bottom-4 left-1/2 z-40 -translate-x-1/2"
            @click="showSuccess = true"
            >Show result</UIButton
        >
    </SharedContainer>
</template>
<script setup lang="ts">
import { storeToRefs } from "pinia";
import AnswerFeedback from "~/components/Games/Detective/AnswerFeedback.vue";
import QuestionBlock from "~/components/Games/Detective/QuestionBlock.vue";
import { detectiveActs, type Phrases, route1 } from "~/data/detective";
import { useScores } from "~/store/scores";
import { useUsers } from "~/store/users";
import { seoFor } from "~/utils/seo";

const uScores = useScores();
const { scores } = storeToRefs(uScores);

const { getScoreByGameAndCurrentUser } = uScores;
const { isLogged } = useUsers();

useSeoMeta(seoFor("detective", "De Detective"));

const text = ref<Phrases>(route1);
const success = ref<boolean>(false);
const showSuccess = ref<boolean>(true);
const pastScore = ref<number>(0);
const hasPastScore = ref<boolean>(false);
const isSaved = ref<boolean>(false);
const disableTranslations = ref<boolean>(false);

// The conversation transcript: one entry per question, revealed as the
// player progresses. Past questions stay mounted (locked bubbles, feedback,
// replies) — nothing is deleted when the next question arrives.
const answers = ref<(string | null)[]>(route1.map(() => null));
const revealedCount = ref<number>(1);

const correctSentences = computed(
    () =>
        answers.value.filter(
            (answer, idx) => answer !== null && answer === route1[idx]?.solution
        ).length
);

function actFor(idx: number) {
    const phrase = route1[idx];
    const previous = route1[idx - 1];
    if (!phrase || phrase.act === previous?.act) return undefined;
    return detectiveActs[phrase.act - 1];
}

function continueFrom(idx: number) {
    if (idx === text.value.length - 1) {
        success.value = true;
        showSuccess.value = true;
        completed();
    } else {
        revealedCount.value = idx + 2;
        nextTick(() => {
            const reduceMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;
            window.scrollTo({
                top: document.body.scrollHeight,
                behavior: reduceMotion ? "auto" : "smooth",
            });
        });
    }
}

async function completed() {
    if (isLogged()) {
        await getScoreByGameAndCurrentUser("games/detective");
        if (scores.value.length > 0) {
            pastScore.value = Number(scores.value[0].score);
            hasPastScore.value = true;
        } else {
            hasPastScore.value = false;
        }
    }
}

function tryAgain() {
    window.location.reload(); // find a better way to reset the state
}

function checkSelection(idx: number, answer: string) {
    if (answers.value[idx] !== null) return;
    answers.value[idx] = answer;
}

function triggerTranslations() {
    const actualTranslations = disableTranslations.value;
    disableTranslations.value = !actualTranslations;
}

function checkIfScoreIsBetter() {
  return isLogged() &&
      (!hasPastScore.value || correctSentences.value > pastScore.value) &&
      !isSaved.value;

}

function saveScore() {
    if (!isLogged()) return;

    uScores.saveScore("games/detective", correctSentences.value);

    //TODO: manage error response
    isSaved.value = true;
}
</script>
