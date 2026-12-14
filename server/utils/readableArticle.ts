export function isReadableArticle(item: {
  description?: string | null;
}): boolean {
  return typeof item.description === "string" && item.description.trim().length > 0;
}
