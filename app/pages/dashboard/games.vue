<template>
  <DashboardContainer basePath="/dashboard">
    <h1 class="sr-only">Games</h1>
    <GamesList />
  </DashboardContainer>
</template>

<script setup lang="ts">
import DashboardContainer from "~/components/Dashboard/DashboardContainer.vue";

useHead({
  title: "Games - Dashboard - Dutch for Developers",
});
</script>
