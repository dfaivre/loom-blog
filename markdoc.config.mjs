import { defineMarkdocConfig } from '@astrojs/markdoc/config';
import shiki from '@astrojs/markdoc/shiki';

// Build-time syntax highlighting (zero client JS shipped).
export default defineMarkdocConfig({
  extends: [
    shiki({
      theme: 'github-dark',
      wrap: true,
    }),
  ],
});
