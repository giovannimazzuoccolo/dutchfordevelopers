export function extractMetaFromVue(fileContent: string): {
  name?: string;
  description?: string;
} {
  const titleMatch = fileContent.match(/<UITitle\s+([^>]*)\/>/);
  let name: string | undefined;

  if (titleMatch?.[1]) {
    const props = titleMatch[1];
    const orange = props.match(/orange\s*=\s*"([^"]+)"/);
    const blue = props.match(/blue\s*=\s*"([^"]+)"/);

    if (orange?.[1] && blue?.[1]) {
      name = `${orange[1]} ${blue[1]}`;
    } else if (orange?.[1]) {
      name = orange[1];
    }
  }

  const pMatch = fileContent.match(
    /<p[^>]*class="[^"]*\bmy-4\b[^"]*"[^>]*>([\s\S]*?)<\/p>/,
  );
  let description: string | undefined;

  if (pMatch?.[1]) {
    const cleaned = pMatch[1]
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    description = cleaned.includes("{{") ? undefined : cleaned;
  }

  return { name, description };
}
