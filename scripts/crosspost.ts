#!/usr/bin/env tsx
/**
 * Manually cross-post a published blog post to enabled platforms (Bluesky live;
 * X stubbed). Writes the returned Bluesky at:// URI + CID back into the post's
 * frontmatter so the comment thread can be wired up later.
 *
 *   npm run crosspost <slug>
 *
 * Reads creds from .env (BLUESKY_HANDLE, BLUESKY_APP_PASSWORD, SITE_URL, X_*).
 */
import 'dotenv/config';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import matter from 'gray-matter';
import { enabledPosters, posters, type CrossPostInput } from '../src/lib/crosspost/index';

const slug = process.argv[2];
if (!slug) {
  console.error('Usage: npm run crosspost <slug>');
  process.exit(1);
}

const filePath = resolve('src/content/posts', `${slug}.mdoc`);
if (!existsSync(filePath)) {
  console.error(`Post not found: ${filePath}`);
  process.exit(1);
}

const env = process.env as Record<string, string | undefined>;
const siteUrl = env.SITE_URL ?? 'http://localhost:4321';

const raw = await readFile(filePath, 'utf8');
const parsed = matter(raw);
const data = parsed.data as Record<string, unknown>;

if (data.draft === true) {
  console.error(`"${slug}" is still a draft. Publish it before cross-posting.`);
  process.exit(1);
}

const input: CrossPostInput = {
  title: String(data.title ?? slug),
  summary: String(data.summary ?? ''),
  url: new URL(`/posts/${slug}`, siteUrl).href,
};

const active = enabledPosters(env);
const disabled = posters.filter((p) => !active.includes(p));
if (disabled.length) {
  console.log(`Skipping disabled platform(s): ${disabled.map((p) => p.name).join(', ')}`);
}
if (active.length === 0) {
  console.error('No platforms enabled. Set BLUESKY_HANDLE + BLUESKY_APP_PASSWORD in .env.');
  process.exit(1);
}

let changed = false;
for (const poster of active) {
  try {
    console.log(`→ Posting to ${poster.name}…`);
    const result = await poster.post(input, env);
    console.log(`  ✓ ${poster.name}: ${result.url ?? result.uri ?? 'done'}`);

    if (poster.name === 'bluesky') {
      data.blueskyUri = result.uri ?? '';
      data.blueskyCid = result.cid ?? '';
      changed = true;
    }
    if (poster.name === 'x') {
      data.xPostedAt = new Date().toISOString();
      changed = true;
    }
  } catch (err) {
    console.error(`  ✗ ${poster.name}: ${(err as Error).message}`);
  }
}

if (changed) {
  const updated = matter.stringify(parsed.content, data);
  await writeFile(filePath, updated, 'utf8');
  console.log(`\nUpdated frontmatter in ${filePath}. Commit the change.`);
}
