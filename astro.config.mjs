// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

const inks = {
  '#d73a49': '#8f2418', '#6f42c1': '#4b2f86', '#005cc5': '#12467f', '#032f62': '#1f3f5c',
  '#22863a': '#1f5527', '#6a737d': '#5a5146', '#e36209': '#7d3609', '#24292e': '#1d1c1a',
  '#b31d28': '#8f2418', '#86181d': '#8f2418',
};

export default defineConfig({
  site: 'https://megh.tech',
  integrations: [mdx()],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  build: { inlineStylesheets: 'always' },
  markdown: { shikiConfig: {
    theme: 'github-light',
    // Darker inks, so code stays readable on the manila tint.
    transformers: [{ span(node) { node.properties.style = String(node.properties.style ?? '').replace(/#[0-9a-f]{6}/gi, (c) => inks[c.toLowerCase()] ?? c); } }],
  } },
});
