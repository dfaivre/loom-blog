import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// These schemas mirror the Keystatic collections in /keystatic.config.ts.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().default(''),
    publishedAt: z.coerce.date(),
    draft: z.boolean().default(true),
    tags: z.array(z.string()).default([]),
    blueskyUri: z.string().default(''),
    blueskyCid: z.string().default(''),
    xPostedAt: z.string().default(''),
  }),
});

const tags = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/tags' }),
  schema: z.object({
    name: z.string(),
  }),
});

export const collections = { posts, tags };
