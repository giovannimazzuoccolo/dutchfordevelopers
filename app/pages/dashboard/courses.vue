<template>
  <DashboardContainer basePath="/dashboard">
    <h1 class="sr-only">Courses</h1>
    <CoursesList />
  </DashboardContainer>
</template>

<script setup lang="ts">
import DashboardContainer from "~/components/Dashboard/DashboardContainer.vue";

useHead({
  title: "Courses - Dashboard - Dutch for Developers",
});
</script>
