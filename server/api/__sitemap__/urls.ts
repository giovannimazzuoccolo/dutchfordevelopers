import { queryCollection } from "#imports";

export default defineSitemapEventHandler(async (event) => {
  const lessons = await queryCollection(event, "learn")
    .select("slug")
    .all();

  return lessons.map((lesson) => ({
    loc: `/learn/${lesson.slug}`,
  }));
});
