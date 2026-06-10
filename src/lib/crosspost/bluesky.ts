import { AtpAgent, RichText } from '@atproto/api';
import type { CrossPoster, CrossPostInput, CrossPostResult, Env } from './index';

/** Convert an at:// post URI to its public bsky.app web URL. */
export function atUriToWebUrl(uri: string): string | undefined {
  // at://did:plc:xxxx/app.bsky.feed.post/rkey
  const match = uri.match(/^at:\/\/([^/]+)\/app\.bsky\.feed\.post\/(.+)$/);
  if (!match) return undefined;
  const [, did, rkey] = match;
  return `https://bsky.app/profile/${did}/post/${rkey}`;
}

export const bluesky: CrossPoster = {
  name: 'bluesky',

  isEnabled(env: Env): boolean {
    return Boolean(env.BLUESKY_HANDLE && env.BLUESKY_APP_PASSWORD);
  },

  async post(input: CrossPostInput, env: Env): Promise<CrossPostResult> {
    if (!this.isEnabled(env)) {
      throw new Error(
        'Bluesky not configured — set BLUESKY_HANDLE and BLUESKY_APP_PASSWORD.'
      );
    }

    const agent = new AtpAgent({ service: 'https://bsky.social' });
    await agent.login({
      identifier: env.BLUESKY_HANDLE!,
      password: env.BLUESKY_APP_PASSWORD!,
    });

    const parts = [input.title];
    if (input.summary) parts.push(input.summary);
    parts.push(input.url);
    const text = parts.join('\n\n');

    // detectFacets auto-detects links/mentions so the URL is clickable.
    const rt = new RichText({ text });
    await rt.detectFacets(agent);

    const res = await agent.post({
      $type: 'app.bsky.feed.post',
      text: rt.text,
      facets: rt.facets,
      createdAt: new Date().toISOString(),
    });

    return {
      platform: 'bluesky',
      uri: res.uri,
      cid: res.cid,
      url: atUriToWebUrl(res.uri),
    };
  },
};
