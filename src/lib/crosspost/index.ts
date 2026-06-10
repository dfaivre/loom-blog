// Framework-agnostic cross-posting layer. Kept free of `astro:*` imports so the
// local `scripts/crosspost.ts` (plain Node) can import these adapters directly.

export interface CrossPostInput {
  title: string;
  summary: string;
  /** Canonical URL of the post. */
  url: string;
}

export interface CrossPostResult {
  platform: string;
  /** Web URL of the created social post, when available. */
  url?: string;
  /** Platform-native identifiers (e.g. Bluesky at:// uri + cid). */
  uri?: string;
  cid?: string;
}

export type Env = Record<string, string | undefined>;

export interface CrossPoster {
  name: string;
  /** Whether this platform is configured/enabled given the environment. */
  isEnabled(env: Env): boolean;
  post(input: CrossPostInput, env: Env): Promise<CrossPostResult>;
}

import { bluesky } from './bluesky';
import { x } from './x';

/** All known platforms. Add a new adapter here and it joins the pipeline. */
export const posters: CrossPoster[] = [bluesky, x];

export function enabledPosters(env: Env): CrossPoster[] {
  return posters.filter((p) => p.isEnabled(env));
}
