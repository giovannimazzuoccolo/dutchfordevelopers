<template>
    <component
        :is="as"
        class="uppercase font-bold text-3xl md:text-5xl text-main-blue dark:text-main-blue-light w-full my-2"
        :class="center ? 'text-center' : 'text-left'"
    >
        <span class="text-main-orange dark:text-main-orange-light">{{ orange }}</span>
        {{ blue }}
    </component>
</template>
<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
    props: {
        orange: String,
        blue: String,
        as: {
            type: String,
            required: false,
            default: 'h2',
        },
        center: {
            type: Boolean,
            required: false,
        },
    },
})
</script>
