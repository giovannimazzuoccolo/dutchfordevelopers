<template>
    <details
        class="group my-2 rounded-xl border border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800"
        :class="compact ? 'mx-auto w-full max-w-xl' : 'w-full'"
    >
        <summary
            class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium text-gray-900 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main-orange dark:text-white [&::-webkit-details-marker]:hidden"
        >
            <span>{{ title }}</span>
            <Icon
                name="fa6-solid:chevron-down"
                class="h-4 w-4 shrink-0 text-gray-500 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none dark:text-gray-400"
                aria-hidden="true"
            />
        </summary>
        <p class="px-3 pb-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            {{ text }}
        </p>
    </details>
</template>
<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
    props: {
        text: String,
        title: String,
        compact: {
            type: Boolean,
            default: false,
        },
    },
})
</script>
