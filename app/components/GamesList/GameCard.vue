<template>
  <NuxtLink :to="`../${props.route}`">
    <div
      class="group h-full rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-lg hover:ring-main-orange/40 focus:outline-none cursor-pointer dark:bg-slate-800 dark:ring-slate-700"
      role="link"
    >
      <div class="flex items-center gap-4 w-full">
        <div class="flex shrink-0 items-center justify-center rounded-xl bg-main-orange/10 p-3">
          <Icon :name="iconName" class="text-main-orange w-8 h-8" />
        </div>
        <div class="w-full min-w-0">
          <h3 class="uppercase text-lg font-bold tracking-wide text-main-blue transition-colors group-hover:text-main-orange dark:text-white dark:group-hover:text-main-orange-light">
            {{ name }}
          </h3>

          <p class="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300">{{ description }}</p>
          <p class="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400" v-if="score">
            Best score
            <span class="font-semibold text-main-orange">{{ score }}</span>
          </p>
        </div>
      </div>
    </div>
  </NuxtLink>
</template>
<script setup lang="ts">
import { computed } from "vue";
const props = defineProps({
  name: String,
  description: String,
  route: {
    type: String,
    required: true,
  },
  icon: String,
  score: {
    type: [String, Number],
    required: false,
  },
});

const iconName = computed(() => {
  if (!props.icon) return "fa6-solid:gamepad";
  return props.icon.includes(":") ? props.icon : `fa6-solid:${props.icon}`;
});
</script>
