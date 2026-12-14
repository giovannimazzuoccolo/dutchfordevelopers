<template>
  <div class="flex justify-center flex-col gap-6 items-center">
    <div v-if="firstAnswer === 1" class="text-green-400">Correct!</div>
    <div v-if="firstAnswer === 0" class="text-red-400">Not correct!</div>
    <div v-if="firstAnswer !== -1">
      <GamesDetectiveAutoreveal :delay="2">
        <div class="flex justify-center gap-6 flex-col items-center">
          <div class="text-center max-w-md">
            <p class="font-semibold">{{ solution }}</p>
            <p class="mt-1 text-sm">{{ explanation?.nl }}</p>
            <p v-if="disableTranslation" class="mt-1 text-xs italic text-gray-500 dark:text-gray-400">{{ explanation?.en }}</p>
          </div>
          <p>
            {{ answers.nl }} <br/>
            <small v-if="disableTranslation" class="text-xs">{{ answers.en }}</small>
          </p>
          <UIButton @click="$emit('continue', true)">Continue</UIButton>
        </div>
      </GamesDetectiveAutoreveal>
    </div>
  </div>
</template>
<script setup lang="ts">

interface Answers {
  en: string
  nl: string
}


defineProps({
  firstAnswer: Number,
  solution: String,
  explanation: {
    type: Object as () => { nl: string; en: string },
    required: false,
  },
  answers: {
    required: true,
    type: Object as () => Answers
  },
  continue: Function,
  disableTranslation: Boolean
});


</script>
