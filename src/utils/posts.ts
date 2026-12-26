import { existsSync } from "node:fs";
import { getCollection } from "astro:content";

export async function publishedPosts() {
  const now = Date.now();
  const posts = await getCollection(
    "blog",
    // Astro 5 can retain the last cached entry when the Markdown directory empties.
    ({ data, filePath }) =>
      !data.draft &&
      data.pubDatetime.getTime() <= now &&
      !!filePath &&
      existsSync(filePath)
  );
  return posts.sort(
    (a, b) => b.data.pubDatetime.getTime() - a.data.pubDatetime.getTime()
  );
}

export function postPath(id: string) {
  return `/posts/${id}/`;
}

export const postDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
