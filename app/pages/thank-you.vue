<template>
  <SharedContainer>
    <UIBlogWrapper>
      <UITitle as="h1" orange="Bedankt" blue="en tot ziens!" center />
      <div class="flex items-center flex-col">
        <UIArticleBlock>
          Your request is on the way :) <br />I'll do the best to get back to
          you!
        </UIArticleBlock>
        <UIArticleBlock> </UIArticleBlock>
      </div>
    </UIBlogWrapper>
  </SharedContainer>
</template>
<script setup lang="ts">
useHead({
  title: "Thank you for contacting Dutch for Developers",
});
</script>
