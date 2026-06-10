import type { CrossPoster, CrossPostInput, CrossPostResult, Env } from './index';

/**
 * X / Twitter adapter — DISABLED by default.
 *
 * X's API has no usable free tier for new developers: it's pay-per-use, roughly
 * $0.01–0.015 per post and ~$0.20 per post containing a URL (which a blog
 * cross-post always has). So this is a ready, same-shape stub. To enable:
 *   1. Get X API credentials (OAuth 1.0a user-context for posting).
 *   2. Set X_ENABLED=true and the X_* secrets in .env.
 *   3. Implement the `post()` body below (e.g. via twitter-api-v2).
 */
export const x: CrossPoster = {
  name: 'x',

  isEnabled(env: Env): boolean {
    return (
      env.X_ENABLED === 'true' &&
      Boolean(
        env.X_API_KEY &&
          env.X_API_SECRET &&
          env.X_ACCESS_TOKEN &&
          env.X_ACCESS_SECRET
      )
    );
  },

  async post(_input: CrossPostInput, _env: Env): Promise<CrossPostResult> {
    throw new Error(
      'X cross-posting is not configured. See src/lib/crosspost/x.ts to enable it.'
    );
  },
};

/** A free, no-API fallback: a web-intent URL that opens X's composer. */
export function xShareIntent(input: { title: string; url: string }): string {
  const text = encodeURIComponent(input.title);
  const url = encodeURIComponent(input.url);
  return `https://x.com/intent/tweet?text=${text}&url=${url}`;
}
