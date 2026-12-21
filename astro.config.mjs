// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * Code theme built from the design tokens rather than a stock theme — a stock
 * block would break the palette. Colours are `var(--…)` references, not hex:
 * Shiki writes them inline, so the block follows `data-theme` like everything
 * else and no colour is duplicated outside theme.css.
 *
 * Restraint is deliberate: the block is mono in --tx-1/2/3 and spends the
 * accent only on keywords.
 */
const sheetCode = {
  name: 'sheet',
  type: /** @type {'dark'} */ ('dark'),
  colors: {
    'editor.background': 'var(--raised)',
    'editor.foreground': 'var(--tx-1)',
  },
  settings: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: 'var(--tx-3)', fontStyle: 'italic' } },
    { scope: ['keyword', 'storage', 'storage.type', 'keyword.control', 'variable.language'], settings: { foreground: 'var(--accent)' } },
    { scope: ['string', 'string.quoted', 'constant.character'], settings: { foreground: 'var(--tx-2)' } },
    { scope: ['constant.numeric', 'constant.language'], settings: { foreground: 'var(--tx-2)' } },
    { scope: ['punctuation', 'meta.brace'], settings: { foreground: 'var(--tx-3)' } },
    { scope: ['entity.name.function', 'support.function', 'entity.name.type', 'support.type'], settings: { foreground: 'var(--tx-1)' } },
    { scope: ['variable', 'variable.parameter', 'meta.definition.variable'], settings: { foreground: 'var(--tx-1)' } },
    { scope: ['entity.name.tag'], settings: { foreground: 'var(--accent)' } },
    { scope: ['entity.other.attribute-name'], settings: { foreground: 'var(--tx-2)' } },
  ],
};

export default defineConfig({
  site: 'https://ismail-dev.my.id',
  output: 'static',
  vite: { plugins: [tailwindcss()] },
  integrations: [
    mdx(),
    // The error page is a route, not a destination.
    sitemap({ filter: (page) => !page.includes('/404') }),
  ],
  // Prefetch every internal link, but only when it is actually considered —
  // viewport prefetching downloaded whole pages while the reader scrolled.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  markdown: {
    shikiConfig: {
      theme: sheetCode,
      wrap: false, // long lines scroll inside the block; see Prose.astro
    },
  },
});
