// @ts-check
import { defineConfig } from 'astro/config';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Keystatic (the admin UI) only runs locally during authoring. We load React,
// the Keystatic integration, and the Node adapter ONLY when ENABLE_KEYSTATIC is
// set (the `dev` script sets it). Production builds stay 100% static — no admin,
// no adapter, no React shipped to the public site.
const enableKeystatic = process.env.ENABLE_KEYSTATIC === 'true';

/** @type {import('astro').AstroIntegration[]} */
let integrations = [markdoc(), sitemap()];
/** @type {import('astro').AstroUserConfig['adapter']} */
let adapter;

if (enableKeystatic) {
  const { default: react } = await import('@astrojs/react');
  const { default: keystatic } = await import('@keystatic/astro');
  const { default: node } = await import('@astrojs/node');
  // react() must come before markdoc(); keystatic() injects the /keystatic admin routes.
  integrations = [react(), markdoc(), keystatic(), sitemap()];
  adapter = node({ mode: 'standalone' });
}

export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  output: 'static',
  integrations,
  adapter,
  vite: {
    plugins: [tailwindcss()],
  },
});
