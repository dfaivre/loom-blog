# Loom

A personal dev blog. Lightweight, free to host, and yours to own:

- **Astro static site** — public pages ship zero JavaScript.
- **Keystatic** git-based CMS — a real admin UI for drafts, tags, and publishing,
  editing markdown files right in this repo. No database, no server, no auth code.
- **Manual cross-posting** to Bluesky (live) and X (pluggable, off by default).
- **Comments via Bluesky** — architected and plumbed, surfaced in a later version.
- **Backup = git.** Your content is markdown in this repo.

## Quick start

```bash
npm install
cp .env.example .env   # fill in later; not needed just to run
npm run dev            # http://localhost:4321  (admin at /keystatic)
```

- Public site: <http://localhost:4321>
- Admin (local only): <http://localhost:4321/keystatic>

Make it yours: edit `src/lib/site.ts` (title, description, author, your Bluesky handle).

## Authoring

Run `npm run dev` and open `/keystatic`:

- **Posts** — create/edit posts. Fields: Title, Slug, Summary, **Publish on**, **Draft**, Tags, body.
- **Tags** — create/manage tags; posts reference them.

Saving writes markdown to `src/content/posts/*.mdoc` (and `src/content/tags/*.yaml`).
Commit and push to publish. The `/keystatic` admin only runs in `npm run dev` — the
deployed site is 100% static.

### Drafts vs. scheduling

| You want… | Set | Result |
|---|---|---|
| Hide a post completely | **Draft = on** | Never built. Genuinely private. |
| Publish now | Draft off, **Publish on** in the past | Live everywhere. |
| Schedule for later | Draft off, **Publish on** in the future | Built, but its link is hidden until the moment arrives (revealed client-side — no rebuild). |

> Scheduling note: a scheduled post's page is technically reachable at its URL before
> the time (client-side hiding is cosmetic, not a hard embargo). Keep it a **Draft**
> until ready if it must stay private. For exact-time *hard* embargo, see
> [Hands-free scheduling](#hands-free-scheduling-optional).

## Cross-posting

After publishing, share a post to your social accounts:

```bash
npm run crosspost <slug>      # e.g. npm run crosspost hello-world
```

- **Bluesky** posts immediately (requires `BLUESKY_HANDLE` + `BLUESKY_APP_PASSWORD`
  in `.env` — create an *app password* in Bluesky → Settings → App Passwords).
- The returned Bluesky `at://` URI is written back into the post's frontmatter
  (`blueskyUri`) — commit it. This is what powers Bluesky comments later.
- **X** is disabled by default (X's API charges ~$0.20 per post with a URL). To enable,
  see `src/lib/crosspost/x.ts`, set `X_ENABLED=true` and the `X_*` secrets. Until then,
  each post page has a free "Share on X" link.

## Comments (later)

The plumbing is in place: each cross-posted post stores its Bluesky URI, and
`src/lib/bluesky-comments.ts` (`getBlueskyReplies`) fetches the reply thread from the
free public AT Protocol API. To turn comments on, render those replies in
`src/components/CommentSection.astro` (no schema or route changes needed).

## Deploy (free, static)

Build produces a static `dist/`:

```bash
npm run build && npm run preview
```

**Cloudflare Pages** (recommended) or **GitHub Pages** — both free for static sites.

Cloudflare Pages: connect this repo, set build command `npm run build`, output dir `dist`,
and env var `SITE_URL` to your domain. (`ASTRO_TELEMETRY_DISABLED=1` is a handy extra env var.)

GitHub Pages: build in CI and publish `dist/`. Set `site` via `SITE_URL`.

### Edit from anywhere (optional)

Keystatic can switch to **GitHub mode**, giving you the admin UI on the deployed site
(commits via the GitHub API) — edit from a phone/browser, no local checkout. To enable:
create a GitHub OAuth app, then set `PUBLIC_KEYSTATIC_STORAGE=github`,
`PUBLIC_KEYSTATIC_REPO=you/loom`, and the `KEYSTATIC_GITHUB_*` secrets. This needs a
server adapter in production (the project already loads `@astrojs/node` when Keystatic is on).

### Hands-free scheduling (optional)

Client-side reveal handles scheduling without infrastructure. If you ever need *exact-time
hard embargo* (the page truly doesn't exist until publish time), use a scheduled rebuild:

1. Create a **Deploy Hook** in Cloudflare Pages (a URL that triggers a build).
2. Enable `.github/workflows/scheduled-rebuild.yml` (disabled by default) or a Cloudflare
   Cron Worker to POST that hook **only when a post is due**.

Don't blindly rebuild hourly — Cloudflare Pages' free tier allows ~500 builds/month, so a
naive hourly cron would exceed it. Rebuild only when something is actually scheduled.

## Project layout

```
keystatic.config.ts      Admin schema + storage mode (local / github)
astro.config.mjs         Loads Keystatic only when ENABLE_KEYSTATIC=true (dev)
src/content.config.ts     Astro content-collection schemas (mirror Keystatic)
src/content/posts/*.mdoc  Your posts (authored via Keystatic)
src/content/tags/*.yaml   Your tags
src/lib/publish.ts        Draft/scheduled filtering
src/lib/crosspost/        Bluesky (live) + X (stub) adapters
src/lib/bluesky-comments.ts  Reply-fetch helper for future comments
scripts/crosspost.ts      `npm run crosspost <slug>`
```

## Notes

- `npm run dev` sets `ENABLE_KEYSTATIC=true` so the admin + React + Node adapter load.
  `npm run build` omits them → a clean static build.
- If a command fails with `EPERM ... mkdir .../astro` (telemetry), set
  `ASTRO_TELEMETRY_DISABLED=1` or run `npx astro telemetry disable` once.
