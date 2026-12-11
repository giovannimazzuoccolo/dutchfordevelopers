export default defineNuxtPlugin(() => {
  const route = useRoute();

  useHead({
    link: [
      {
        key: "canonical",
        rel: "canonical",
        href: computed(
          () => `https://www.dutchfordevelopers.com${route.path}`
        ),
      },
    ],
  });
});
