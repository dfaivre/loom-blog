import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/**
 * Built into the static site? Everything that isn't a draft. Scheduled (future)
 * posts ARE built so the client-side ScheduleGate can reveal them at the exact
 * moment without a rebuild. Drafts are never built — the true-embargo lever.
 */
export function isBuildable(post: Post): boolean {
  return !post.data.draft;
}

/**
 * Live right now? Used for things that can't be gated client-side (RSS, sitemap)
 * and for build-time "is this already public" checks.
 */
export function isLive(post: Post, now: Date = new Date()): boolean {
  return !post.data.draft && post.data.publishedAt.getTime() <= now.getTime();
}

/** All buildable posts (non-draft), newest first. */
export async function getBuildablePosts(): Promise<Post[]> {
  const posts = await getCollection('posts', isBuildable);
  return posts.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
  );
}

/** Posts that are live at build time (for RSS/sitemap), newest first. */
export async function getLivePosts(now: Date = new Date()): Promise<Post[]> {
  const posts = await getCollection('posts', (p) => isLive(p, now));
  return posts.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
  );
}
