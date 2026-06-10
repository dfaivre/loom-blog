import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getLivePosts } from '../lib/publish';
import { SITE } from '../lib/site';

// RSS can't be gated client-side, so it includes only posts live at build time.
// Scheduled posts join the feed on the next build after they go live.
export async function GET(context: APIContext) {
  const posts = await getLivePosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.publishedAt,
      link: `/posts/${post.id}/`,
      categories: post.data.tags,
    })),
  });
}
