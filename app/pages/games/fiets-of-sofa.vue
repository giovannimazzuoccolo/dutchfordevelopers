<template>
  <SharedContainer>
    <UITitle as="h1" orange="Fiets of" blue="Sofa" />
    <div class="relative">
      <EndScreen
        v-if="finished && lastAnswered"
        :score="score"
        :total="round.length"
        :last-sentence="lastAnswered.sentence"
        :last-guess="lastAnswered.guess"
        :last-correct="lastAnswered.correct"
        :is-logged-in="loggedIn"
        :best-status="bestStatus"
        :past-score="pastScore"
        :has-past-score="hasPastScore"
        :saved="isSaved"
        :saving="isSaving"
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
          <SpeechBubble
            :key="currentSentence.dutchSentence"
            class="min-h-28"
            data-testid="sentence-card"
            emoji="👨"
            :text="currentSentence.dutchSentence"
            :typing-ms="TYPING_MS"
            tone="speaker"
            fit-content
            size="large"
            @ready="sentenceReady = true"
          >
            <template v-if="dutchVoice" #actions>
              <button
                type="button"
                aria-label="Listen to the sentence in Dutch"
                title="Listen in Dutch"
                class="inline-flex size-9 items-center justify-center rounded-full bg-main-orange/15 text-main-orange transition hover:bg-main-orange hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main-orange dark:bg-main-orange/20 dark:text-main-orange-light dark:hover:bg-main-orange dark:hover:text-white"
                @click="speakCurrentSentence"
              >
                <Icon name="fa6-solid:volume-high" class="size-4" />
              </button>
            </template>
          </SpeechBubble>

          <div
            ref="choicesGroup"
            class="flex items-center justify-center gap-6 transition-opacity duration-200 sm:gap-10"
            :class="
              sentenceReady ? '' : 'pointer-events-none opacity-60'
            "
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
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import ChoiceButton from "~/components/Games/FietsOfSofa/ChoiceButton.vue";
import EndScreen from "~/components/Games/FietsOfSofa/EndScreen.vue";
import PreviousSentence from "~/components/Games/FietsOfSofa/PreviousSentence.vue";
import SpeechBubble from "~/components/Games/SpeechBubble.vue";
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
  TYPING_MS,
  buildRound,
  isCorrect,
  type BestLookupStatus,
} from "~/utils/fietsOfSofa";
import { seoFor } from "~/utils/seo";
import { pickDutchVoice, speakDutch } from "~/utils/tts";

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
const sentenceReady = ref(false);
const bestStatus = ref<BestLookupStatus>("not-needed");
const pastScore = ref(0);
const hasPastScore = ref(false);
const existingScoreId = ref<string | undefined>(undefined);
const isSaved = ref(false);
const isSaving = ref(false);
const choicesGroup = ref<HTMLElement | null>(null);
const voices = ref<SpeechSynthesisVoice[]>([]);
const dutchVoice = computed(() => pickDutchVoice(voices.value));

let lockTimer: ReturnType<typeof setTimeout> | undefined;
let voiceRetry: ReturnType<typeof setTimeout> | undefined;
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

function clearLockTimer() {
  if (lockTimer) {
    clearTimeout(lockTimer);
    lockTimer = undefined;
  }
}

function loadVoices() {
  if (typeof window === "undefined" || !window.speechSynthesis?.getVoices) {
    return;
  }
  voices.value = window.speechSynthesis.getVoices();
}

function stopSpeaking() {
  if (typeof window === "undefined") return;
  window.speechSynthesis?.cancel?.();
}

function speakCurrentSentence() {
  const sentence = currentSentence.value;
  if (!sentence || !sentenceReady.value || !dutchVoice.value) return;
  speakDutch(sentence.dutchSentence, voices.value);
}

function choose(guess: FietsOfSofaAnswer) {
  if (finished.value || locked.value || !sentenceReady.value) return;
  const sentence = currentSentence.value;
  if (!sentence) return;

  stopSpeaking();
  const correct = isCorrect(sentence, guess);
  results.value.push({ guess, correct });
  if (correct) score.value += 1;
  sentenceReady.value = false;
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
  stopSpeaking();
  clearLockTimer();
  round.value = buildRound(fietsOfSofaSentences);
  currentIndex.value = 0;
  score.value = 0;
  results.value = [];
  finished.value = false;
  locked.value = false;
  sentenceReady.value = false;
  isSaved.value = false;
  isSaving.value = false;
  bestStatus.value = "not-needed";
  pastScore.value = 0;
  hasPastScore.value = false;
  existingScoreId.value = undefined;

  await nextTick();
  choicesGroup.value?.querySelector("button")?.focus();
}

onMounted(() => {
  loadVoices();
  if (window.speechSynthesis) {
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    window.speechSynthesis.onvoiceschanged = loadVoices;
    if (!dutchVoice.value) {
      voiceRetry = setTimeout(() => {
        voiceRetry = undefined;
        loadVoices();
      }, 500);
    }
  }
});

onUnmounted(() => {
  clearLockTimer();
  if (voiceRetry) {
    clearTimeout(voiceRetry);
    voiceRetry = undefined;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
    if (window.speechSynthesis.onvoiceschanged === loadVoices) {
      window.speechSynthesis.onvoiceschanged = null;
    }
    window.speechSynthesis.cancel?.();
  }
});
</script>
