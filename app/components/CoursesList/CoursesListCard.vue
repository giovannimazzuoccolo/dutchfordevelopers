<template>
    <div
        class="group h-full rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-lg hover:ring-main-orange/40 focus:outline-none cursor-pointer dark:bg-slate-800 dark:ring-slate-700"
        role="link"
        @click="navigate"
    >
        <div class="flex justify-between items-start gap-3 w-full">
            <h3 class="uppercase text-lg font-bold tracking-wide text-main-blue transition-colors group-hover:text-main-orange dark:text-white dark:group-hover:text-main-orange-light">
                {{ title }}
            </h3>
            <span v-if="isRead" class="flex shrink-0 items-center justify-center rounded-full bg-main-orange/10 p-1">
                <Icon
                    name="fa6-solid:circle-check"
                    class="text-main-orange w-5 h-5"
                />
            </span>
        </div>
        <p class="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">{{ description }}</p>
        <div v-if="level" class="flex flex-wrap gap-2 mt-4">
            <UIBadge :level="level" />
        </div>
    </div>
</template>
<script setup lang="ts">

const router = useRouter();

const props = defineProps<{
    title: string;
    description?: string;
    route: string;
    isRead?: boolean;
    level?: string;
}>();

function navigate() {
    //this can be also wrapped into a <NuxtLink>
    router.push(props.route);
}
</script>
