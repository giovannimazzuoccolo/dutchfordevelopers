<template>
  <SharedContainer>
    <UITitle as="h1" orange="Fiets of" blue="Sofa" />
    <div class="relative">
      <EndScreen
        v-if="finished && lastAnswered"
        :score="score"
        :total="round.length"
        :guesses="guesses"
        :last-sentence="lastAnswered.sentence"
        :last-guess="lastAnswered.guess"
        :last-correct="lastAnswered.correct"
        :is-logged-in="loggedIn"
        :best-status="bestStatus"
        :past-score="pastScore"
        :has-past-score="hasPastScore"
        :saved="isSaved"
        :saving="isSaving"
        description="Play Fiets of Sofa: help Daan decide whether the weather is good for cycling or better spent on the sofa."
        @save="saveScore"
        @retry-best="loadBestScore"
        @try-again="tryAgain"
      />

      <p class="my-4 dark:text-white">
        Play Fiets of Sofa: help Daan decide whether the weather is good for
        cycling or better spent on the sofa.
      </p>
      <UIAccordion
        thin
        title="Instructions"
        text="Read Daan's sentence, then choose 🚲 Fiets or 🛋️ Sofa. Ten sentences per round."
      />
      <div class="my-4 flex flex-wrap justify-between gap-2 dark:text-white">
        <p>
          Sentence:
          <strong
            >{{ Math.min(currentIndex + 1, round.length) }} /
            {{ round.length }}</strong
          >
        </p>
        <p>
          Score: <strong>{{ score }}</strong>
        </p>
      </div>

      <div class="mx-auto flex max-w-3xl flex-col items-center gap-8 pb-8">
        <template v-if="currentSentence">
          <div
            data-testid="sentence-card"
            class="flex min-h-28 w-full items-start justify-start"
          >
            <div
              class="max-w-[85%] rounded-2xl rounded-tl-sm bg-main-orange/10 px-4 py-3 text-left shadow-sm dark:bg-main-orange/20"
            >
              <p
                class="text-lg leading-relaxed text-gray-900 dark:text-white sm:text-xl md:text-2xl"
              >
                {{ currentSentence.dutchSentence }}
              </p>
            </div>
          </div>

          <div
            ref="choicesGroup"
            class="flex items-center justify-center gap-6 sm:gap-10"
            role="group"
            aria-label="Choose cycling weather or stay inside"
          >
            <ChoiceButton answer="fiets" @select="choose" />
            <ChoiceButton answer="sofa" @select="choose" />
          </div>
        </template>

        <div
          data-testid="answer-live-region"
          aria-live="polite"
          class="w-full"
        >
          <PreviousSentence
            v-if="!finished && lastAnswered"
            :sentence="lastAnswered.sentence"
            :guess="lastAnswered.guess"
            :correct="lastAnswered.correct"
            :live="false"
          />
        </div>
      </div>
    </div>
  </SharedContainer>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from "vue";
import ChoiceButton from "~/components/Games/FietsOfSofa/ChoiceButton.vue";
import EndScreen from "~/components/Games/FietsOfSofa/EndScreen.vue";
import PreviousSentence from "~/components/Games/FietsOfSofa/PreviousSentence.vue";
import {
  fietsOfSofaSentences,
  type FietsOfSofaAnswer,
  type FietsOfSofaSentence,
} from "~/data/fietsOfSofa";
import { REQUEST_STATUS } from "~/enums/serverRequests";
import { useScores } from "~/store/scores";
import { useUsers } from "~/store/users";
import {
  INPUT_LOCK_MS,
  buildRound,
  isCorrect,
  type BestLookupStatus,
} from "~/utils/fietsOfSofa";
import { seoFor } from "~/utils/seo";

useSeoMeta(seoFor("fiets-of-sofa", "Fiets of Sofa"));

type GuessResult = { guess: FietsOfSofaAnswer; correct: boolean };

const uScores = useScores();
const { isLogged } = useUsers();
const loggedIn = computed(() => isLogged());

const round = useState<FietsOfSofaSentence[]>("fiets-of-sofa-round", () =>
  buildRound(fietsOfSofaSentences),
);
const currentIndex = ref(0);
const score = ref(0);
const results = ref<GuessResult[]>([]);
const finished = ref(false);
const locked = ref(false);
const bestStatus = ref<BestLookupStatus>("not-needed");
const pastScore = ref(0);
const hasPastScore = ref(false);
const existingScoreId = ref<string | undefined>(undefined);
const isSaved = ref(false);
const isSaving = ref(false);
const choicesGroup = ref<HTMLElement | null>(null);

let lockTimer: ReturnType<typeof setTimeout> | undefined;
let roundToken = 0;

const currentSentence = computed(
  () => round.value[currentIndex.value] ?? null,
);

const lastAnswered = computed(() => {
  const idx = currentIndex.value - 1;
  const sentence = round.value[idx];
  const result = results.value[idx];
  if (!sentence || !result) return null;
  return { sentence, guess: result.guess, correct: result.correct };
});

const guesses = computed(() => results.value.map((result) => result.guess));

function clearLockTimer() {
  if (lockTimer) {
    clearTimeout(lockTimer);
    lockTimer = undefined;
  }
}

function choose(guess: FietsOfSofaAnswer) {
  if (finished.value || locked.value) return;
  const sentence = currentSentence.value;
  if (!sentence) return;

  const correct = isCorrect(sentence, guess);
  results.value.push({ guess, correct });
  if (correct) score.value += 1;
  currentIndex.value += 1;

  if (currentIndex.value >= round.value.length) {
    finished.value = true;
    locked.value = false;
    clearLockTimer();
    void loadBestScore();
    return;
  }

  locked.value = true;
  clearLockTimer();
  lockTimer = setTimeout(() => {
    locked.value = false;
    lockTimer = undefined;
  }, INPUT_LOCK_MS);
}

async function loadBestScore() {
  const token = roundToken;
  if (!isLogged()) {
    if (token === roundToken) bestStatus.value = "not-needed";
    return;
  }

  bestStatus.value = "loading";
  const rows =
    (await uScores.getScoreByGameAndCurrentUser("games/fiets-of-sofa")) ?? [];
  if (token !== roundToken) return;

  if (uScores.request === REQUEST_STATUS.ERROR) {
    bestStatus.value = "error";
    return;
  }

  let bestRow = rows[0];
  for (const row of rows) {
    if (!bestRow || Number(row.score) > Number(bestRow.score)) bestRow = row;
  }

  pastScore.value = bestRow ? Number(bestRow.score) : 0;
  hasPastScore.value = !!bestRow;
  existingScoreId.value = bestRow ? String(bestRow.id) : undefined;
  bestStatus.value = "ready";
}

async function saveScore() {
  if (
    !isLogged() ||
    bestStatus.value !== "ready" ||
    isSaved.value ||
    isSaving.value
  ) {
    return;
  }

  const token = roundToken;
  isSaving.value = true;
  try {
    await uScores.saveScore(
      "games/fiets-of-sofa",
      score.value,
      existingScoreId.value,
    );

    if (token === roundToken && uScores.request === REQUEST_STATUS.SUCCESS) {
      isSaved.value = true;
      pastScore.value = score.value;
      hasPastScore.value = true;
    }
  } finally {
    if (token === roundToken) isSaving.value = false;
  }
}

async function tryAgain() {
  roundToken += 1;
  clearLockTimer();
  round.value = buildRound(fietsOfSofaSentences);
  currentIndex.value = 0;
  score.value = 0;
  results.value = [];
  finished.value = false;
  locked.value = false;
  isSaved.value = false;
  isSaving.value = false;
  bestStatus.value = "not-needed";
  pastScore.value = 0;
  hasPastScore.value = false;
  existingScoreId.value = undefined;

  await nextTick();
  choicesGroup.value?.querySelector("button")?.focus();
}

onUnmounted(clearLockTimer);
</script>
