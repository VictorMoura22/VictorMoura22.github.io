// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// https://astro.build/config
export default defineConfig({
  // Domínio de produção na Vercel. Trocar se um domínio próprio for adicionado
  // depois — daqui saem as URLs do sitemap e as tags canônicas.
  site: 'https://victor-moura22-github-io.vercel.app',
  integrations: [mdx(), sitemap()],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
});
