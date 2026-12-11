<template>
  <SharedContainer>
    <div v-if="request === REQUEST_STATUS.LOADING">
      <div class="flex w-full flex-1 justify-center items-center">
        <UISpinner/>
      </div>
    </div>
    <div v-else-if="request === REQUEST_STATUS.ERROR" class="dark:text-white">
      <em>Jammer,</em> we are sorry, we are not able to retrieve any article 😔
    </div>
    <div v-else>
      <p class="text-left md:text-center dark:text-white m-4">
        A list of news articles in Dutch, which can be translated with just one click.
        The sources are nu.nl and nrc.nl. The level badge estimates the article difficulty
        (A2–B2) from sentence length and long words. <br/>
        If you know of any other RSS resources that you would like me to consider, please
        let me know by.
        <UILink
            href="https://github.com/giovannimazzuoccolo/dutchfordevelopers/issues"
            target="_blank"
        >opening an issue
        </UILink
        >
        or use the
        <NuxtLink to="/contacts">contact page</NuxtLink>
      </p>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <template v-for="article in articles">
          <ArticleCard
              :description="article.description"
              :link="article.link"
              :title="article.title"
              :source="article.source"
              :level="estimateReadingLevel(article.description)"
          />
        </template>
      </div>
    </div>
  </SharedContainer>
</template>
<script lang="ts" setup>
import {REQUEST_STATUS} from "~/enums/serverRequests";
import {useArticlesStore} from "~/store/articles";
import ArticleCard from "~/components/ReadList/ArticleCard.vue";
import {estimateReadingLevel} from "~/utils/readingLevel";
import {storeToRefs} from 'pinia'

const articlesStore = useArticlesStore()

const {articles, request} = storeToRefs(articlesStore)

// SSR-friendly initial fetch: runs on the server via useAsyncData so the
// article grid is present in view-source. Cached in the Nuxt payload, so
// hydration does not trigger a duplicate request.
await useAsyncData("articles-list", () => articlesStore.getArticles())

</script>
