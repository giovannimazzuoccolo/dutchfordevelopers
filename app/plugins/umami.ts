export default defineNuxtPlugin(() => {
  if (import.meta.dev) return;

  useHead({
    script: [
      {
        key: "umami",
        src: "https://cloud.umami.is/script.js",
        defer: true,
        "data-website-id": "f32e6701-a146-4cdd-afe2-678a383b8e15",
      },
    ],
  });
});
