import { config, fields, collection } from '@keystatic/core';

// Storage is env-aware so you can flip to GitHub mode (edit-from-anywhere,
// commits via the GitHub API) later without a rewrite. Default is local mode:
// the admin writes straight to your markdown files while running `npm run dev`.
//
// NOTE: this config is bundled into the browser (the admin is a React app), so
// we read `import.meta.env` (Vite-replaced, browser-safe), NOT `process.env`.
// Vars must be prefixed `PUBLIC_` to be exposed to the client.
const storage =
  import.meta.env.PUBLIC_KEYSTATIC_STORAGE === 'github'
    ? ({
        kind: 'github',
        repo: import.meta.env.PUBLIC_KEYSTATIC_REPO as `${string}/${string}`,
      } as const)
    : ({ kind: 'local' } as const);

export default config({
  storage,
  ui: {
    brand: { name: 'Loom' },
  },
  collections: {
    posts: collection({
      label: 'Posts',
      slugField: 'title',
      path: 'src/content/posts/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'publishedAt', 'draft'],
      schema: {
        title: fields.slug({
          name: { label: 'Title', validation: { isRequired: true } },
        }),
        summary: fields.text({
          label: 'Summary',
          description: 'Short blurb shown in lists, RSS, and cross-posts.',
          multiline: true,
        }),
        publishedAt: fields.datetime({
          label: 'Publish on',
          description:
            'When this post goes live. A future time = scheduled (revealed client-side at that moment).',
          defaultValue: { kind: 'now' },
        }),
        draft: fields.checkbox({
          label: 'Draft',
          description: 'Drafts are never built — genuinely hidden from the public site.',
          defaultValue: true,
        }),
        tags: fields.array(
          fields.relationship({ label: 'Tag', collection: 'tags' }),
          {
            label: 'Tags',
            itemLabel: (props) => props.value ?? 'Select a tag',
          }
        ),
        // --- auto-managed by `npm run crosspost` (do not hand-edit) ---
        blueskyUri: fields.text({ label: 'Bluesky URI (auto)' }),
        blueskyCid: fields.text({ label: 'Bluesky CID (auto)' }),
        xPostedAt: fields.text({ label: 'X posted at (auto)' }),
        // --- body ---
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    tags: collection({
      label: 'Tags',
      slugField: 'name',
      path: 'src/content/tags/*',
      schema: {
        name: fields.slug({
          name: { label: 'Name', validation: { isRequired: true } },
        }),
      },
    }),
  },
});
