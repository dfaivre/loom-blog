// Comments-via-Bluesky helper (v1.5). When a post has been cross-posted, its
// `blueskyUri` is stored in frontmatter; the replies to that post become the
// comment thread. This reads the PUBLIC AT Protocol API — no auth, free.
//
// In v1 this is wired but not surfaced (CommentSection shows links instead).
// To enable rendering, call getBlueskyReplies(post.data.blueskyUri) and map
// the returned thread into the UI.

const PUBLIC_API = 'https://public.api.bsky.app';

export interface BlueskyReply {
  uri: string;
  cid: string;
  author: {
    handle: string;
    displayName?: string;
    avatar?: string;
  };
  text: string;
  createdAt: string;
  replies: BlueskyReply[];
}

interface ThreadNode {
  post?: {
    uri: string;
    cid: string;
    author: { handle: string; displayName?: string; avatar?: string };
    record: { text?: string; createdAt?: string };
  };
  replies?: ThreadNode[];
}

function mapNode(node: ThreadNode): BlueskyReply | null {
  if (!node.post) return null;
  const { post } = node;
  return {
    uri: post.uri,
    cid: post.cid,
    author: {
      handle: post.author.handle,
      displayName: post.author.displayName,
      avatar: post.author.avatar,
    },
    text: post.record.text ?? '',
    createdAt: post.record.createdAt ?? '',
    replies: (node.replies ?? [])
      .map(mapNode)
      .filter((r): r is BlueskyReply => r !== null),
  };
}

/** Fetch the reply thread for a cross-posted Bluesky post (top-level replies). */
export async function getBlueskyReplies(
  blueskyUri: string,
  fetchImpl: typeof fetch = fetch
): Promise<BlueskyReply[]> {
  if (!blueskyUri) return [];
  const endpoint = `${PUBLIC_API}/xrpc/app.bsky.feed.getPostThread?uri=${encodeURIComponent(
    blueskyUri
  )}&depth=6`;
  const res = await fetchImpl(endpoint);
  if (!res.ok) return [];
  const data = (await res.json()) as { thread?: ThreadNode };
  const root = data.thread ? mapNode(data.thread) : null;
  return root?.replies ?? [];
}
