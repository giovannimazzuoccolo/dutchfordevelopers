<template>
  <DashboardContainer basePath="/dashboard">
    <h1 class="sr-only">Read</h1>
    <ReadList />
  </DashboardContainer>
</template>

<script setup lang="ts">
import DashboardContainer from "~/components/Dashboard/DashboardContainer.vue";

useHead({
  title: "Read - Dashboard - Dutch for Developers",
});
</script>
