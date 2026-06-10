// Site-wide metadata. Edit these to make the blog yours.
export const SITE = {
  title: 'Loom',
  description: 'A personal dev blog.',
  author: 'dfaivre',
  // Public Bluesky handle (used for "Discuss" links). No leading @.
  blueskyHandle: 'you.bsky.social',
  // Resolved from astro.config `site` (set via SITE_URL).
  get url() {
    return import.meta.env.SITE ?? 'http://localhost:4321';
  },
} as const;
