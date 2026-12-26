import rss from "@astrojs/rss";
import { SITE } from "@/config";
import { postPath, publishedPosts } from "@/utils/posts";

export async function GET() {
  const posts = await publishedPosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: SITE.website,
    items: posts.map(({ data, id }) => ({
      link: postPath(id),
      title: data.title,
      description: data.description,
      pubDate: data.pubDatetime,
    })),
  });
}
