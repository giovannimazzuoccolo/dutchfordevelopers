<template>
  <div
      class="group h-full rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-lg hover:ring-main-orange/40 focus:outline-none cursor-pointer dark:bg-slate-800 dark:ring-slate-700 flex flex-col"
      role="link"
  >
    <h3 class="text-lg font-semibold leading-snug tracking-tight text-gray-900 transition-colors group-hover:text-main-orange dark:text-white dark:group-hover:text-main-orange-light mb-2" @click="navigate">
      {{ title }}
    </h3>
    <div v-if="source || level" class="flex flex-wrap gap-2 mb-3">
      <UIBadge v-if="source" :text="source" variant="neutral" />
      <UIBadge v-if="level" :level="level" />
    </div>
    <div class="gap-2 w-full break-words text-[15px] leading-7 text-gray-700 dark:text-gray-200">
      <template v-for="word in getWords()">
        <Translatable :word="word"/>
        <!--<p class="dark:text-white">{{ contentSnippet }}</p>-->
      </template>
    </div>
  </div>
</template>
<script setup lang="ts">
import Translatable from './Translatable.vue'

const props = defineProps<{
  title: string
  link: string
  description: string
  source?: string
  level?: string
}>()

const getWords = () => {
  return props.description.split(' ')
}

function navigate() {
  location.href = props.link
}

</script>
