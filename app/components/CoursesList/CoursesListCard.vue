<template>
    <div
        class="rounded-md bg-white shadow-sm ring-1 ring-black ring-opacity-5 focus:outline-none p-4 cursor-pointer hover:bg-gray-100 dark:bg-slate-800 hover:dark:bg-slate-600"
        role="link"
        @click="navigate"
    >
        <div class="flex justify-between items-center w-full">
            <h3 class="uppercase text-xl text-main-orange my-2">
                {{ title }}
            </h3>
            <Icon
                v-if="isRead"
                name="fa6-solid:circle-check"
                class="text-main-orange w-6 h-6"
            />
        </div>
        <p class="dark:text-white">{{ description }}</p>
        <div v-if="level || nativeReviewed !== undefined" class="flex flex-wrap gap-2 mt-3">
            <UIBadge v-if="level" :level="level" />
            <UIBadge
                :text="nativeReviewed ? 'Native reviewed' : 'Review pending'"
                :variant="nativeReviewed ? 'green' : 'neutral'"
            />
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
    nativeReviewed?: boolean;
}>();

function navigate() {
    //this can be also wrapped into a <NuxtLink>
    router.push(props.route);
}
</script>
