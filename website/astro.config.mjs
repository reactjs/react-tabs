import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://reactcommunity.org',
  base: '/react-tabs',
  trailingSlash: 'always',
  integrations: [
    react(),
    starlight({
      title: 'react-tabs',
      logo: { src: './src/assets/logo.svg' },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/reactjs/react-tabs',
        },
      ],
      customCss: ['./src/styles.css'],
      components: {
        TableOfContents: './src/components/TableOfContents.astro',
        Pagination: './src/components/Pagination.astro',
      },
      sidebar: [
        { slug: '', label: 'Getting started' },
        { label: 'Migrating to v7', link: '/migration/' },
        {
          label: 'Guides',
          items: [
            { slug: 'guides/compatibility' },
            { slug: 'guides/selection' },
            { slug: 'guides/dynamic-tabs' },
            { slug: 'guides/panels' },
            { slug: 'guides/custom-components' },
            { slug: 'guides/server-rendering' },
            { slug: 'accessibility' },
          ],
        },
        {
          label: 'Styling',
          items: [
            { slug: 'styling', label: 'Custom CSS' },
            { slug: 'styling/classic' },
            { slug: 'styling/underline' },
            { slug: 'styling/segmented' },
            { slug: 'styling/pills' },
            { slug: 'styling/connected' },
            { slug: 'styling/soft' },
          ],
        },
        {
          label: 'API reference',
          items: [
            { slug: 'api/tabs' },
            { slug: 'api/tab-list' },
            { slug: 'api/tab' },
            { slug: 'api/tab-panel' },
          ],
        },
        {
          label: 'Examples',
          items: [
            { slug: 'examples/disabled' },
            { slug: 'examples/nested' },
            { slug: 'examples/url' },
            { slug: 'examples/scrollable' },
            { slug: 'examples/responsive' },
            { slug: 'examples/avengers' },
            { slug: 'examples/documents' },
            { slug: 'examples/rtl' },
          ],
        },
      ],
    }),
  ],
  vite: {
    resolve: {
      // Use the workspace source without intercepting stylesheet imports.
      alias: [
        {
          find: /^react-tabs$/,
          replacement: fileURLToPath(
            new URL('../src/index.ts', import.meta.url),
          ),
        },
      ],
    },
  },
});
